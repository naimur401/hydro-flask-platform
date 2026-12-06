import { Router, Request } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();
const schema = z.object({
  sessionId: z.string().min(8),
  email: z.string().email(),
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: z.string().optional(),
  addressId: z.union([z.string().uuid(), z.literal('')]).optional(),
  paymentMethod: z.enum(['credit_card', 'paypal', 'shop_pay', 'apple_pay', 'google_pay']),
  coupon: z.string().optional(), giftCard: z.string().optional(),
});

function getUserId(req: Request): string | null {
  try {
    return (jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { userId: string }).userId;
  } catch {
    return null;
  }
}

router.post('/', async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });
  const d = parsed.data;
  const userId = getUserId(req);
  const fail = (error: string) => res.status(400).json({ error });
  const savedAddress = d.addressId && userId
    ? await prisma.address.findFirst({ where: { id: d.addressId, userId } })
    : null;
  if (d.addressId && !savedAddress) return fail('Saved address not found for this account');

  const cart = await prisma.cart.findUnique({
    where: { sessionId: d.sessionId },
    include: { items: { include: { product: true, variant: true } } },
  });
  if (!cart || cart.items.length === 0) return fail('Cart is empty');

  const items = cart.items.map((i) => {
    const price = (i.variant?.price ?? i.product.price) + i.customPrice;
    return { productId: i.productId, variantId: i.variantId, name: i.product.name,
      variantName: i.variant?.name, price, quantity: i.quantity, total: price * i.quantity,
      customText: i.customText, customFont: i.customFont, customPlacement: i.customPlacement,
      customPrice: i.customPrice };
  });
  const subtotal = items.reduce((s, i) => s + i.total, 0);

  for (const i of items) {
    const need = items.filter((x) => x.productId === i.productId && x.variantId === i.variantId).reduce((s, x) => s + x.quantity, 0);
    const stock = await prisma.inventory.findFirst({
      where: i.variantId
        ? { productId: i.productId, variantId: i.variantId }
        : { productId: i.productId, variantId: null },
    });
    if (!stock || stock.quantity < need) return fail(`Not enough stock: ${i.name}`);
  }

  let discount = 0;
  let couponId: string | null = null;
  const couponCode = d.coupon?.trim().toUpperCase();
  if (couponCode) {
    if (!userId) return fail('Please log in to use a coupon');
    const c = await prisma.coupon.findUnique({ where: { code: couponCode } });
    const now = new Date();
    if (!c || !c.isActive || (c.startsAt && c.startsAt > now) || (c.expiresAt && c.expiresAt < now)) return fail('Invalid or expired coupon');
    if (c.scope !== 'ALL') return fail('This coupon is not supported yet');
    if (c.minPurchase && subtotal < c.minPurchase) return fail(`Minimum order is $${(c.minPurchase / 100).toFixed(2)}`);
    if (c.usageLimit !== null && c.usedCount >= c.usageLimit) return fail('Coupon limit reached');
    const used = await prisma.couponUsage.count({ where: { couponId: c.id, userId } });
    if (used >= c.perUserLimit) return fail('You already used this coupon');
    discount = c.type === 'PERCENTAGE' ? Math.floor((subtotal * c.value) / 100) : c.value;
    if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
    discount = Math.min(discount, subtotal);
    couponId = c.id;
  }

  const shippingFee = subtotal >= 4900 ? 0 : 500;
  let total = subtotal - discount + shippingFee;
  let giftCardId: string | null = null;
  let giftUsed = 0;
  const giftCode = d.giftCard?.trim().toUpperCase();
  if (giftCode) {
    const g = await prisma.giftCard.findUnique({ where: { code: giftCode } });
    if (!g || !g.isActive || g.balance <= 0 || (g.expiresAt && g.expiresAt < new Date())) return fail('Invalid or empty gift card');
    giftCardId = g.id;
    giftUsed = Math.min(g.balance, total);
    total -= giftUsed;
  }

  const order = await prisma.$transaction(async (tx) => {
    const removed = await tx.cartItem.deleteMany({ where: { id: { in: cart.items.map((i) => i.id) } } });
    if (removed.count !== cart.items.length) throw new Error('Cart changed, try again');
    for (const i of items) {
      const r = await tx.inventory.updateMany({
        where: i.variantId
          ? { productId: i.productId, variantId: i.variantId, quantity: { gte: i.quantity } }
          : { productId: i.productId, variantId: null, quantity: { gte: i.quantity } },
        data: { quantity: { decrement: i.quantity } },
      });
      if (r.count === 0) throw new Error('Out of stock');
    }
    const created = await tx.order.create({
      data: {
        orderNumber: `NB-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId, guestEmail: d.email, subtotal, discount, couponId, shippingFee, total,
        shippingAddressId: savedAddress?.id,
        notes: savedAddress
          ? `${savedAddress.fullName}, ${savedAddress.street}, ${savedAddress.city}, ${savedAddress.state} ${savedAddress.postalCode}, ${savedAddress.country}`
          : `${d.name}, ${d.address}, ${d.city}, ${d.state || ''} ${d.postalCode}, ${d.country || ''}`,
        items: { create: items },
        payment: {
          create: {
            provider: d.paymentMethod,
            amount: total,
            currency: 'usd',
            status: 'PENDING',
          },
        },
      },
    });
    if (couponId && userId) {
      await tx.couponUsage.create({ data: { couponId, userId, orderId: created.id } });
      await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
    }
    if (giftCardId) {
      const r = await tx.giftCard.updateMany({ where: { id: giftCardId, balance: { gte: giftUsed } }, data: { balance: { decrement: giftUsed } } });
      if (r.count === 0) throw new Error('Gift card balance changed');
      await tx.giftCardTransaction.create({ data: { giftCardId, orderId: created.id, amount: -giftUsed, type: 'REDEEM' } });
    }
    return created;
  });
  res.status(201).json({ orderNumber: order.orderNumber, discount, giftUsed, total, paymentMethod: d.paymentMethod });
});

router.get('/mine', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const orders = await prisma.order.findMany({
    where: { userId },
    include: {
      items: true,
      payment: { select: { provider: true, status: true } },
      shipment: { select: { deliveredAt: true } },
      returnRequests: { select: { id: true, reason: true, status: true, adminNote: true, createdAt: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  const now = Date.now();
  const returnWindowMs = 30 * 24 * 60 * 60 * 1000;
  res.json(orders.map((order) => {
    const deliveredAt = order.shipment?.deliveredAt ?? order.createdAt;
    const ageMs = now - deliveredAt.getTime();
    return {
      ...order,
      canRequestReturn: order.status === 'DELIVERED'
        && order.returnRequests.length === 0
        && ageMs >= 0
        && ageMs <= returnWindowMs,
    };
  }));
});

export default router;