import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();
const qty = z.number().int().min(1).max(99);
const addSchema = z.object({
  sessionId: z.string().min(8),
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullish(),
  quantity: qty,
  personalization: z.object({
    text: z.string().trim().min(1).max(12),
    font: z.enum(['sans', 'serif', 'script']),
    placement: z.enum(['front', 'back']),
  }).optional(),
});

router.get('/:sessionId', async (req, res) => {
  const cart = await prisma.cart.findUnique({
    where: { sessionId: req.params.sessionId },
    include: { items: { include: { product: { include: { images: true } }, variant: true }, orderBy: { createdAt: 'asc' } } },
  });
  res.json(cart || { items: [] });
});

router.post('/', async (req, res) => {
  const parsed = addSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });
  const { sessionId, productId, quantity, personalization } = parsed.data;
  const variantId = parsed.data.variantId || null;
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { productCategories: { select: { category: { select: { slug: true } } } } },
  });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const canPersonalize = product.productCategories.some(({ category }) => category.slug === 'water-bottles');
  if (personalization && !canPersonalize) {
    return res.status(400).json({ error: 'Personalization is only available for bottles' });
  }
  const stock = await prisma.inventory.findFirst({
    where: variantId
      ? { variantId }
      : { productId, variantId: null },
    select: { quantity: true },
  });
  if (!stock) return res.status(409).json({ error: 'Not enough stock available' });
  const cart = await prisma.cart.upsert({ where: { sessionId }, update: {}, create: { sessionId } });
  const item = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId,
      variantId,
      customText: personalization?.text ?? null,
      customFont: personalization?.font ?? null,
      customPlacement: personalization?.placement ?? null,
    },
  });
  const cartItemsForVariant = await prisma.cartItem.findMany({
    where: { cartId: cart.id, productId, variantId },
    select: { id: true, quantity: true },
  });
  const nextQuantity = item ? Math.min(99, item.quantity + quantity) : quantity;
  const requestedTotal = cartItemsForVariant.reduce((total, cartItem) => total + cartItem.quantity, 0)
    + (item ? nextQuantity - item.quantity : quantity);
  if (stock.quantity < requestedTotal) {
    return res.status(409).json({ error: 'Not enough stock available' });
  }
  if (item) {
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: nextQuantity } });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        variantId,
        quantity,
        customText: personalization?.text,
        customFont: personalization?.font,
        customPlacement: personalization?.placement,
        customPrice: personalization ? 500 : 0,
      },
    });
  }
  res.json({ message: 'Added to cart' });
});

router.patch('/:sessionId/items/:id', async (req, res) => {
  const parsed = qty.safeParse(req.body.quantity);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid quantity' });
  const item = await prisma.cartItem.findFirst({
    where: { id: req.params.id, cart: { sessionId: req.params.sessionId } },
    select: { productId: true, variantId: true },
  });
  if (!item) return res.status(404).json({ error: 'Cart item not found' });
  const stock = await prisma.inventory.findFirst({
    where: item.variantId
      ? { productId: item.productId, variantId: item.variantId }
      : { productId: item.productId, variantId: null },
  });
  const cartItemsForVariant = await prisma.cartItem.findMany({
    where: {
      cart: { sessionId: req.params.sessionId },
      productId: item.productId,
      variantId: item.variantId,
    },
    select: { id: true, quantity: true },
  });
  const requestedTotal = cartItemsForVariant.reduce(
    (total, cartItem) => total + (cartItem.id === req.params.id ? parsed.data : cartItem.quantity),
    0,
  );
  if (!stock || stock.quantity < requestedTotal) {
    return res.status(409).json({ error: 'Not enough stock available' });
  }
  await prisma.cartItem.updateMany({
    where: { id: req.params.id, cart: { sessionId: req.params.sessionId } },
    data: { quantity: parsed.data },
  });
  res.json({ message: 'Updated' });
});

router.delete('/:sessionId/items/:id', async (req, res) => {
  await prisma.cartItem.deleteMany({ where: { id: req.params.id, cart: { sessionId: req.params.sessionId } } });
  res.json({ message: 'Removed' });
});

export default router;