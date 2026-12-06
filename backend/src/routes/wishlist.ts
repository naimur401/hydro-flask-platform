import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();

router.use((req, res, next) => {
  try {
    res.locals.userId = (jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { userId: string }).userId;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in' });
  }
});

router.get('/', async (req, res) => {
  const list = await prisma.wishlist.findUnique({
    where: { userId: res.locals.userId },
    include: { items: { include: { product: { select: { name: true, slug: true, price: true } } } } },
  });
  res.json(list?.items || []);
});

router.post('/', async (req, res) => {
  const id = z.string().uuid().safeParse(req.body.productId);
  if (!id.success) return res.status(400).json({ error: 'Invalid product' });
  const userId = res.locals.userId;
  const list = await prisma.wishlist.upsert({ where: { userId }, update: {}, create: { userId } });
  const found = await prisma.wishlistItem.findFirst({ where: { wishlistId: list.id, productId: id.data } });
  if (!found) await prisma.wishlistItem.create({ data: { wishlistId: list.id, productId: id.data } });
  res.json({ message: 'Saved' });
});

router.delete('/:id', async (req, res) => {
  await prisma.wishlistItem.deleteMany({ where: { id: req.params.id, wishlist: { userId: res.locals.userId } } });
  res.json({ message: 'Removed' });
});

export default router;