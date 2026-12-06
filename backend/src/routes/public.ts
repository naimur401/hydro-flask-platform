import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();

router.post('/track', async (req, res) => {
  const parsed = z.object({ orderNumber: z.string().trim().min(3), email: z.string().trim().email() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid order number and email' });
  const order = await prisma.order.findFirst({
    where: { orderNumber: parsed.data.orderNumber, guestEmail: { equals: parsed.data.email, mode: 'insensitive' } },
    select: {
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      shipment: {
        select: { carrier: true, trackingNumber: true, status: true, shippedAt: true, deliveredAt: true, updatedAt: true },
      },
    },
  });
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

router.post('/newsletter', async (req, res) => {
  const email = z.string().trim().toLowerCase().email().safeParse(req.body.email);
  if (!email.success) return res.status(400).json({ error: 'Invalid email' });
  await prisma.newsletterSubscriber.upsert({ where: { email: email.data }, update: { isActive: true }, create: { email: email.data } });
  res.json({ message: 'Subscribed' });
});

router.post('/contact', async (req, res) => {
  const parsed = z.object({
    name: z.string().trim().min(2),
    email: z.string().trim().email(),
    subject: z.string().trim().min(2),
    message: z.string().trim().min(10),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please complete all required fields' });
  await prisma.contactMessage.create({ data: parsed.data });
  res.status(201).json({ message: 'Message received' });
});

export default router;