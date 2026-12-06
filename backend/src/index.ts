import publicRoutes from './routes/public';
import rewardRoutes from './routes/rewards';
import reviewRoutes from './routes/reviews';
import wishlistRoutes from './routes/wishlist';
import { requireAdmin } from './middleware/requireAdmin';
import express, { Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import cartRoutes from './routes/cart';
import orderRoutes from './routes/orders';
import addressRoutes from './routes/addresses';
import returnRoutes from './routes/returns';
import adminRoutes from './routes/admin'; // Admin Routes

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/admin', requireAdmin, adminRoutes); // Mount Admin Routes

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'Hydro Flask API' });
});

app.listen(PORT, () => {
  console.log("🚀 Server running on http://localhost:" + PORT);
});
