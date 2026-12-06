import { randomBytes } from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();
const status = z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED']);
const shipmentStatus = z.enum(['PENDING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED']);
const returnDecision = z.enum(['APPROVED', 'REJECTED', 'RECEIVED']);
const fields = z.object({
  price: z.number().int().positive(),
  stock: z.number().int().min(0),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']),
});
const newProduct = fields.extend({ name: z.string().trim().min(2), description: z.string(), image: z.string().url() });

router.get('/returns', async (req, res) => {
  res.json(await prisma.returnRequest.findMany({
    include: {
      order: { select: { orderNumber: true, guestEmail: true, total: true } },
      user: { select: { email: true } },
    },
    orderBy: { createdAt: 'desc' },
  }));
});

router.get('/contact-messages', async (req, res) => {
  res.json(await prisma.contactMessage.findMany({
    select: { id: true, name: true, email: true, subject: true, message: true, isRead: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  }));
});

router.patch('/contact-messages/:id', async (req, res) => {
  const parsedId = z.string().uuid().safeParse(String(req.params.id));
  const parsedBody = z.object({ isRead: z.boolean() }).safeParse(req.body);
  if (!parsedId.success || !parsedBody.success) return res.status(400).json({ error: 'Invalid message update' });

  const updated = await prisma.contactMessage.updateMany({
    where: { id: parsedId.data },
    data: { isRead: parsedBody.data.isRead },
  });
  if (updated.count === 0) return res.status(404).json({ error: 'Contact message not found' });
  res.json({ id: parsedId.data, isRead: parsedBody.data.isRead });
});

router.patch('/returns/:id', async (req, res) => {
  const parsed = z.object({
    status: returnDecision,
    adminNote: z.string().trim().max(500).optional(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid return decision' });
  if (parsed.data.status === 'REJECTED' && !parsed.data.adminNote) {
    return res.status(400).json({ error: 'Add a reason when rejecting a return request' });
  }

  const id = String(req.params.id);
  const request = await prisma.returnRequest.findUnique({ where: { id } });
  if (!request) return res.status(404).json({ error: 'Return request not found' });
  const canApproveOrReject = request.status === 'REQUESTED'
    && (parsed.data.status === 'APPROVED' || parsed.data.status === 'REJECTED');
  const canReceive = request.status === 'APPROVED' && parsed.data.status === 'RECEIVED';
  if (!canApproveOrReject && !canReceive) return res.status(409).json({ error: 'Invalid return status transition' });

  const updated = await prisma.$transaction(async (tx) => {
    const saved = await tx.returnRequest.update({
      where: { id },
      data: { status: parsed.data.status, adminNote: parsed.data.adminNote || null },
    });
    if (parsed.data.status === 'RECEIVED') {
      await tx.order.update({ where: { id: request.orderId }, data: { status: 'RETURNED' } });
    }
    return saved;
  });
  res.json(updated);
});

router.get('/dashboard', async (req, res) => {
  const [totalOrders, totalProducts, totalCustomers, sales] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.aggregate({ where: { status: 'DELIVERED' }, _sum: { total: true } }),
  ]);
  res.json({ totalOrders, totalProducts, totalCustomers, totalSales: sales._sum.total || 0 });
});

router.get('/products', async (req, res) => {
  res.json(await prisma.product.findMany({ include: { inventory: true }, orderBy: { createdAt: 'desc' } }));
});

router.post('/products', async (req, res) => {
  const parsed = newProduct.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid product data' });
  const { stock, image, ...data } = parsed.data;
  const slug = `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
  await prisma.product.create({
    data: { ...data, slug, images: { create: { url: image, isPrimary: true } }, inventory: { create: { quantity: stock } } },
  });
  res.status(201).json({ message: 'Created' });
});

router.patch('/products/:id', async (req, res) => {
  const parsed = fields.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid product data' });
  const { stock, ...data } = parsed.data;
  const id = String(req.params.id);
  const old = await prisma.product.findUnique({ where: { id } });
  if (!old) return res.status(404).json({ error: 'Not found' });
  await prisma.product.update({ where: { id }, data });
  if (old.price !== data.price) await prisma.productVariant.updateMany({ where: { productId: id }, data: { price: data.price } });
  const inventory = await prisma.inventory.findFirst({ where: { productId: id, variantId: null } });
  if (inventory) {
    await prisma.inventory.update({ where: { id: inventory.id }, data: { quantity: stock } });
  } else {
    await prisma.inventory.create({ data: { productId: id, quantity: stock } });
  }
  res.json({ message: 'Updated' });
});

router.get('/orders', async (req, res) => {
  res.json(await prisma.order.findMany({
    include: {
      items: true,
      payment: { select: { provider: true, status: true } },
      shipment: { select: { carrier: true, trackingNumber: true, status: true, shippedAt: true, deliveredAt: true } },
    },
    orderBy: { createdAt: 'desc' },
  }));
});

router.patch('/orders/:id/shipment', async (req, res) => {
  const parsed = z.object({
    carrier: z.string().trim().max(80).optional(),
    trackingNumber: z.string().trim().max(120).optional(),
    status: shipmentStatus,
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid shipment data' });

  const { carrier: rawCarrier, trackingNumber: rawTrackingNumber, status: nextStatus } = parsed.data;
  const carrier = rawCarrier || null;
  const trackingNumber = rawTrackingNumber || null;
  if (['SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(nextStatus) && (!carrier || !trackingNumber)) {
    return res.status(400).json({ error: 'Carrier and tracking number are required for this shipment status' });
  }

  const id = String(req.params.id);
  const order = await prisma.order.findUnique({ where: { id }, select: { id: true } });
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const shipment = await prisma.$transaction(async (tx) => {
    const existing = await tx.shipment.findUnique({ where: { orderId: id } });
    const now = new Date();
    const saved = await tx.shipment.upsert({
      where: { orderId: id },
      create: {
        orderId: id,
        carrier,
        trackingNumber,
        status: nextStatus,
        shippedAt: nextStatus === 'PENDING' ? null : now,
        deliveredAt: nextStatus === 'DELIVERED' ? now : null,
      },
      update: {
        carrier,
        trackingNumber,
        status: nextStatus,
        shippedAt: nextStatus === 'PENDING' ? null : existing?.shippedAt || now,
        deliveredAt: nextStatus === 'DELIVERED'
          ? existing?.deliveredAt || now
          : null,
      },
    });

    if (nextStatus === 'SHIPPED' || nextStatus === 'IN_TRANSIT' || nextStatus === 'DELIVERED' || nextStatus === 'RETURNED') {
      const orderStatus = nextStatus === 'IN_TRANSIT' ? 'SHIPPED' : nextStatus;
      await tx.order.update({ where: { id }, data: { status: orderStatus } });
    }
    return saved;
  });

  res.json(shipment);
});

router.patch('/orders/:id/payment', async (req, res) => {
  const parsed = z.object({ status: z.enum(['PENDING', 'PAID']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payment status' });

  const updated = await prisma.payment.updateMany({
    where: { orderId: String(req.params.id), provider: 'cash_on_delivery' },
    data: { status: parsed.data.status },
  });
  if (updated.count === 0) return res.status(404).json({ error: 'Cash-on-delivery payment not found' });
  res.json({ message: 'Payment updated' });
});

router.patch('/orders/:id', async (req, res) => {
  const parsed = status.safeParse(req.body.status);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid status' });
  const id = String(req.params.id);
  await prisma.$transaction(async (tx) => {
    const changed = await tx.order.updateMany({ where: { id, status: { not: 'CANCELLED' } }, data: { status: parsed.data } });
    if (changed.count === 0 || parsed.data !== 'CANCELLED') return;
    const used = await tx.giftCardTransaction.findMany({ where: { orderId: id, type: 'REDEEM' } });
    for (const u of used) {
      await tx.giftCard.update({ where: { id: u.giftCardId }, data: { balance: { increment: -u.amount } } });
      await tx.giftCardTransaction.create({ data: { giftCardId: u.giftCardId, orderId: id, amount: -u.amount, type: 'REFUND' } });
    }
    const items = await tx.orderItem.findMany({ where: { orderId: id } });
    for (const i of items) {
      await tx.inventory.updateMany({ where: { productId: i.productId }, data: { quantity: { increment: i.quantity } } });
    }
  });
  res.json({ message: 'Updated' });
});

router.get('/reviews', async (req, res) => {
  res.json(await prisma.review.findMany({ where: { isApproved: false }, include: { product: { select: { name: true } } } }));
});

router.patch('/reviews/:id', async (req, res) => {
  const review = await prisma.review.update({ where: { id: String(req.params.id) }, data: { isApproved: true } });
  const stats = await prisma.review.aggregate({ where: { productId: review.productId, isApproved: true }, _avg: { rating: true }, _count: true });
  await prisma.product.update({ where: { id: review.productId }, data: { ratingAvg: stats._avg.rating || 0, ratingCount: stats._count } });
  res.json({ message: 'Approved' });
});

router.get('/giftcards', async (req, res) => {
  res.json(await prisma.giftCard.findMany({ orderBy: { createdAt: 'desc' } }));
});

router.post('/giftcards', async (req, res) => {
  const parsed = z.object({ amount: z.number().int().positive(), message: z.string().max(200) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });
  const { amount, message } = parsed.data;
  const code = `GC-${randomBytes(6).toString('hex').toUpperCase()}`;
  await prisma.giftCard.create({ data: { code, initialAmount: amount, balance: amount, message } });
  res.status(201).json({ code });
});

router.get('/colors', async (req, res) => {
  res.json(await prisma.product.findMany({ include: { variants: true }, orderBy: { createdAt: 'desc' } }));
});

router.post('/colors', async (req, res) => {
  const parsed = z.object({
    productId: z.string().uuid(),
    name: z.string().trim().min(1),
    color: z.string().min(3),
    image: z.string().url(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });
  const { productId, name, color, image } = parsed.data;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const old = await prisma.productVariant.findFirst({ where: { productId, name } });
  if (old) await prisma.productVariant.update({ where: { id: old.id }, data: { color, image } });
  else await prisma.productVariant.create({ data: { productId, name, color, image, price: product.price, sku: `V-${Date.now()}` } });
  res.json({ message: 'Saved' });
});

export default router;