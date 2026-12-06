import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const user = jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { role: string };
    if (user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
    next();
  } catch {
    res.status(401).json({ error: 'Not authenticated' });
  }
}