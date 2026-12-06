import { Router } from 'express';
import { prisma } from '../prisma';

const router = Router();

router.get('/', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const category = String(req.query.category || '');
  const collection = String(req.query.collection || '');
  const products = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      ...(q && { name: { contains: q, mode: 'insensitive' as const } }),
      ...(category === 'drinkware'
        ? { productCategories: { some: { category: { slug: { in: ['tumblers', 'coffee-tea'] } } } } }
        : category && { productCategories: { some: { category: { slug: category } } } }),
      ...(collection === 'new-arrivals'
        ? { isFeatured: true }
        : collection && { productCollections: { some: { collection: { slug: collection, isActive: true } } } }),
    },
    omit: { costPrice: true },
    include: { images: true, variants: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(products);
});

router.get('/categories', async (_req, res) => {
  res.json(await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  }));
});

router.get('/collections', async (_req, res) => {
  const [collections, newArrivalCount] = await Promise.all([
    prisma.collection.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: true } } },
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
    }),
    prisma.product.count({ where: { status: 'ACTIVE', isFeatured: true } }),
  ]);
  res.json(collections.map((collection) => collection.slug === 'new-arrivals'
    ? {
      ...collection,
      description: 'Discover the latest featured products.',
      _count: { products: newArrivalCount },
    }
    : collection));
});

router.get('/collections/:slug', async (req, res) => {
  const collection = await prisma.collection.findFirst({
    where: { slug: String(req.params.slug), isActive: true },
    select: { id: true, name: true, slug: true, description: true, image: true, isFeatured: true },
  });
  if (!collection) return res.status(404).json({ error: 'Collection not found' });
  res.json(collection.slug === 'new-arrivals'
    ? { ...collection, description: 'Discover the latest featured products.' }
    : collection);
});

router.get('/:slug', async (req, res) => {
  const product = await prisma.product.findFirst({
    where: { slug: req.params.slug, status: 'ACTIVE' },
    omit: { costPrice: true },
    include: {
      images: true,
      variants: { include: { inventory: { select: { quantity: true, lowStock: true } } } },
      inventory: { select: { quantity: true, lowStock: true, variantId: true } },
      reviews: { where: { isApproved: true }, include: { user: { select: { firstName: true } } } },
      productCategories: { include: { category: true } },
    },
  });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

export default router;
