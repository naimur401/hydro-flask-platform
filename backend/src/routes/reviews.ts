import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();
const schema = z.object({
  productId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(1000),
});

router.get('/:productId', async (req, res) => {
  res.json(await prisma.review.findMany({
    where: { productId: req.params.productId, isApproved: true },
    include: { user: { select: { firstName: true } } },
    orderBy: { createdAt: 'desc' },
  }));
});

router.post('/', async (req, res) => {
  let userId: string;
  try {
    userId = (jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { userId: string }).userId;
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid review' });
  const { productId, rating, comment } = parsed.data;
  const found = await prisma.review.findFirst({ where: { productId, userId } });
  if (found) return res.status(400).json({ error: 'You already reviewed this product' });
  await prisma.review.create({ data: { productId, userId, rating, comment } });
  res.status(201).json({ message: 'Sent for approval' });
});

export default router;