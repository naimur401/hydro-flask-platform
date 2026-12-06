import { Router, Request } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma';

const router = Router();

const addressFields = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(5).max(30),
  country: z.string().trim().min(2).max(80),
  state: z.string().trim().min(1).max(80),
  city: z.string().trim().min(1).max(80),
  street: z.string().trim().min(3).max(200),
  postalCode: z.string().trim().min(2).max(20),
  isDefault: z.boolean().optional(),
});

function getUserId(req: Request): string | null {
  try {
    const token = req.cookies.token;
    if (!token) return null;
    return (jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }).userId;
  } catch {
    return null;
  }
}

router.get('/', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  res.json(await prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  }));
});

router.post('/', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const parsed = addressFields.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Enter valid address details' });
  const existingCount = await prisma.address.count({ where: { userId } });
  const isDefault = parsed.data.isDefault ?? existingCount === 0;
  const address = await prisma.$transaction(async (tx) => {
    if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return tx.address.create({ data: { ...parsed.data, isDefault, userId } });
  });
  res.status(201).json(address);
});

router.patch('/:id', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const parsed = addressFields.partial().safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data || {}).length === 0) {
    return res.status(400).json({ error: 'Enter valid address details' });
  }
  const existing = await prisma.address.findFirst({ where: { id: String(req.params.id), userId } });
  if (!existing) return res.status(404).json({ error: 'Address not found' });
  const address = await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return tx.address.update({ where: { id: existing.id }, data: parsed.data });
  });
  res.json(address);
});

router.delete('/:id', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const existing = await prisma.address.findFirst({ where: { id: String(req.params.id), userId } });
  if (!existing) return res.status(404).json({ error: 'Address not found' });
  await prisma.$transaction(async (tx) => {
    await tx.address.delete({ where: { id: existing.id } });
    if (existing.isDefault) {
      const nextAddress = await tx.address.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
      if (nextAddress) await tx.address.update({ where: { id: nextAddress.id }, data: { isDefault: true } });
    }
  });
  res.json({ message: 'Address deleted' });
});

export default router;
