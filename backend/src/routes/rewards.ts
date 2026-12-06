import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';

const router = Router();

router.get('/', async (req, res) => {
  let userId: string;
  try {
    userId = (jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { userId: string }).userId;
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  const orders = await prisma.order.findMany({
    where: { userId, status: 'DELIVERED' },
    orderBy: { createdAt: 'desc' },
  });
  const history = orders.map((o) => ({ orderNumber: o.orderNumber, points: Math.floor((o.subtotal - o.discount) / 100) }));
  res.json({ points: history.reduce((s, h) => s + h.points, 0), history });
});

export default router;