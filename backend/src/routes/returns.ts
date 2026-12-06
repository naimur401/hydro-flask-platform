import { Request, Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();
const returnWindowMs = 30 * 24 * 60 * 60 * 1000;

function getUserId(req: Request): string | null {
  try {
    const token = req.cookies.token;
    if (!token || !process.env.JWT_SECRET) return null;
    return (jwt.verify(token, process.env.JWT_SECRET) as { userId: string }).userId;
  } catch {
    return null;
  }
}

router.post('/', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const parsed = z.object({
    orderId: z.string().uuid(),
    reason: z.enum(['changed_mind', 'damaged', 'wrong_item', 'other']),
    details: z.string().trim().max(500).optional(),
    unused: z.literal(true),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Confirm the item is unused and enter valid return details' });

  const order = await prisma.order.findFirst({
    where: { id: parsed.data.orderId, userId },
    select: { id: true, status: true, createdAt: true, shipment: { select: { deliveredAt: true } } },
  });
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status !== 'DELIVERED') return res.status(400).json({ error: 'Only delivered orders can be returned' });

  const deliveredAt = order.shipment?.deliveredAt ?? order.createdAt;
  const ageMs = Date.now() - deliveredAt.getTime();
  if (ageMs < 0 || ageMs > returnWindowMs) return res.status(400).json({ error: 'The 30-day return window has passed' });

  const existingRequest = await prisma.returnRequest.findFirst({ where: { orderId: order.id } });
  if (existingRequest) return res.status(409).json({ error: 'A return request already exists for this order' });

  const reason = parsed.data.details
    ? `${parsed.data.reason}: ${parsed.data.details}`
    : parsed.data.reason;
  const returnRequest = await prisma.returnRequest.create({
    data: { orderId: order.id, userId, reason },
  });
  res.status(201).json(returnRequest);
});

export default router;
