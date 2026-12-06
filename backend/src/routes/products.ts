import { Router } from 'express';
import { prisma } from '../prisma';

const router = Router();

const fallbackCategories = [
  { id: 'cat-bottles', name: 'Water Bottles', slug: 'water-bottles', description: 'Insulated stainless steel water bottles for every adventure.', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600', sortOrder: 1, isActive: true },
  { id: 'cat-tumblers', name: 'Tumblers', slug: 'tumblers', description: 'Keep drinks hot or cold with premium tumblers.', image: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=600', sortOrder: 2, isActive: true },
  { id: 'cat-coffee', name: 'Coffee & Tea', slug: 'coffee-tea', description: 'Coffee and tea gear for the perfect brew.', image: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=600', sortOrder: 3, isActive: true },
  { id: 'cat-food', name: 'Food Jars', slug: 'food-jars', description: 'Insulated food jars for meals on the go.', image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600', sortOrder: 4, isActive: true },
  { id: 'cat-coolers', name: 'Coolers', slug: 'coolers', description: 'Hard and soft coolers for every outing.', image: 'https://images.unsplash.com/photo-1589802829985-817e51171b92?w=600', sortOrder: 5, isActive: true },
  { id: 'cat-accessories', name: 'Accessories', slug: 'accessories', description: 'Lids, boots, brushes and more.', image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600', sortOrder: 6, isActive: true },
];

const fallbackProducts = [
  { id: 'fallback-wide-mouth', name: 'Wide Mouth 32 oz', slug: 'wide-mouth-32-oz', subtitle: 'Insulated Stainless Steel Water Bottle', description: 'Our bestselling wide mouth bottle. TempShield insulation keeps drinks cold up to 24 hours.', shortDescription: 'Cold 24h / Hot 12h', price: 4495, compareAtPrice: 5495, sku: 'WM32-BLK', status: 'ACTIVE', isFeatured: true, ratingAvg: 4.8, ratingCount: 124, tags: ['bestseller', 'insulated'], images: [{ id: 'img-1', url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800', alt: 'Wide Mouth bottle', sortOrder: 0 }], variants: [{ id: 'var-1', name: 'Black', sku: 'WM32-BLK', price: 4495, color: 'Black', size: null, capacity: '32 oz', image: null, isActive: true, inventory: { quantity: 25, lowStock: 5 } }], inventory: [{ quantity: 25, lowStock: 5, variantId: null }], productCategories: [{ category: { name: 'Water Bottles', slug: 'water-bottles' } }] },
  { id: 'fallback-standard-mouth', name: 'Standard Mouth 21 oz', slug: 'standard-mouth-21-oz', subtitle: 'Lightweight Insulated Bottle', description: 'Perfect for everyday hydration. Fits in most cup holders.', shortDescription: 'Cold 24h / Hot 12h', price: 3295, compareAtPrice: null, sku: 'SM21-BLK', status: 'ACTIVE', isFeatured: true, ratingAvg: 4.7, ratingCount: 89, tags: ['everyday'], images: [{ id: 'img-2', url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&sat=-100', alt: 'Standard Mouth bottle', sortOrder: 0 }], variants: [{ id: 'var-2', name: 'Pacific', sku: 'SM21-PAC', price: 3295, color: 'Blue', size: null, capacity: '21 oz', image: null, isActive: true, inventory: { quantity: 18, lowStock: 5 } }], inventory: [{ quantity: 18, lowStock: 5, variantId: null }], productCategories: [{ category: { name: 'Water Bottles', slug: 'water-bottles' } }] },
  { id: 'fallback-tumbler', name: 'Coffee Tumbler 12 oz', slug: 'coffee-tumbler-12-oz', subtitle: 'Insulated Coffee Tumbler', description: 'Your morning coffee stays hot for hours.', shortDescription: 'Hot 6h / Cold 12h', price: 2795, compareAtPrice: null, sku: 'CT12-BLK', status: 'ACTIVE', isFeatured: true, ratingAvg: 4.6, ratingCount: 52, tags: ['coffee'], images: [{ id: 'img-3', url: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=800', alt: 'Coffee tumbler', sortOrder: 0 }], variants: [{ id: 'var-3', name: 'Black', sku: 'CT12-BLK', price: 2795, color: 'Black', size: null, capacity: '12 oz', image: null, isActive: true, inventory: { quantity: 30, lowStock: 5 } }], inventory: [{ quantity: 30, lowStock: 5, variantId: null }], productCategories: [{ category: { name: 'Coffee & Tea', slug: 'coffee-tea' } }] },
  { id: 'fallback-food-jar', name: 'Insulated Food Jar 16 oz', slug: 'insulated-food-jar-16-oz', subtitle: 'Stainless Steel Food Jar', description: 'Keeps food hot or cold. Leak-proof lid.', shortDescription: 'Hot 6h / Cold 24h', price: 3995, compareAtPrice: null, sku: 'FJ16-BLK', status: 'ACTIVE', isFeatured: true, ratingAvg: 4.7, ratingCount: 41, tags: ['food'], images: [{ id: 'img-4', url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800', alt: 'Insulated food jar', sortOrder: 0 }], variants: [{ id: 'var-4', name: 'Black', sku: 'FJ16-BLK', price: 3995, color: 'Black', size: null, capacity: '16 oz', image: null, isActive: true, inventory: { quantity: 22, lowStock: 5 } }], inventory: [{ quantity: 22, lowStock: 5, variantId: null }], productCategories: [{ category: { name: 'Food Jars', slug: 'food-jars' } }] },
  { id: 'fallback-cooler', name: 'Hard Cooler 20L', slug: 'hard-cooler-20l', subtitle: 'Insulated Hard Cooler', description: 'Keeps ice for days. Rugged construction.', shortDescription: 'Ice retention 3 days', price: 19995, compareAtPrice: null, sku: 'HC20-GRY', status: 'ACTIVE', isFeatured: true, ratingAvg: 4.9, ratingCount: 36, tags: ['cooler', 'limited'], images: [{ id: 'img-5', url: 'https://images.unsplash.com/photo-1589802829985-817e51171b92?w=800', alt: 'Hard cooler', sortOrder: 0 }], variants: [{ id: 'var-5', name: 'Grey', sku: 'HC20-GRY', price: 19995, color: 'Grey', size: null, capacity: '20L', image: null, isActive: true, inventory: { quantity: 12, lowStock: 3 } }], inventory: [{ quantity: 12, lowStock: 3, variantId: null }], productCategories: [{ category: { name: 'Coolers', slug: 'coolers' } }] },
  { id: 'fallback-boot', name: 'Flex Boot', slug: 'flex-boot', subtitle: 'Silicone Bottle Boot', description: 'Protects your bottle from dents and scratches.', shortDescription: 'Fits 32 oz wide mouth', price: 895, compareAtPrice: null, sku: 'FB-32-BLK', status: 'ACTIVE', isFeatured: false, ratingAvg: 4.5, ratingCount: 28, tags: ['accessory'], images: [{ id: 'img-6', url: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800', alt: 'Bottle accessory', sortOrder: 0 }], variants: [{ id: 'var-6', name: 'Black', sku: 'FB-32-BLK', price: 895, color: 'Black', size: null, capacity: null, image: null, isActive: true, inventory: { quantity: 40, lowStock: 5 } }], inventory: [{ quantity: 40, lowStock: 5, variantId: null }], productCategories: [{ category: { name: 'Accessories', slug: 'accessories' } }] },
];

router.get('/', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const category = String(req.query.category || '');
  const collection = String(req.query.collection || '');
  try {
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
  } catch {
    let products = [...fallbackProducts];
    if (q) products = products.filter((product) => `${product.name} ${product.subtitle}`.toLowerCase().includes(q.toLowerCase()));
    if (category === 'drinkware') products = products.filter((product) => ['tumblers', 'coffee-tea'].includes(product.productCategories[0]?.category.slug));
    else if (category) products = products.filter((product) => product.productCategories[0]?.category.slug === category);
    if (collection === 'new-arrivals') products = products.filter((product) => product.isFeatured);
    res.json(products);
  }
});

router.get('/categories', async (req, res) => {
  try {
    res.json(await prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }));
  } catch {
    res.json(fallbackCategories);
  }
});

router.get('/collections', async (req, res) => {
  try {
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
  } catch {
    res.json([
      { id: 'collection-new', name: 'New Arrivals', slug: 'new-arrivals', description: 'Discover the latest featured products.', image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800', isFeatured: true, isActive: true, _count: { products: fallbackProducts.filter((product) => product.isFeatured).length } },
      { id: 'collection-outdoor', name: 'Outdoor Essentials', slug: 'outdoor-essentials', description: 'Gear for your next adventure.', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800', isFeatured: true, isActive: true, _count: { products: fallbackProducts.length } },
    ]);
  }
});

router.get('/collections/:slug', async (req, res) => {
  try {
  const collection = await prisma.collection.findFirst({
    where: { slug: String(req.params.slug), isActive: true },
    select: { id: true, name: true, slug: true, description: true, image: true, isFeatured: true },
  });
  if (!collection) return res.status(404).json({ error: 'Collection not found' });
  res.json(collection.slug === 'new-arrivals'
    ? { ...collection, description: 'Discover the latest featured products.' }
    : collection);
  } catch {
    const slug = String(req.params.slug);
    if (slug === 'new-arrivals') return res.json({ id: 'collection-new', name: 'New Arrivals', slug, description: 'Discover the latest featured products.', image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800', isFeatured: true });
    if (slug === 'outdoor-essentials') return res.json({ id: 'collection-outdoor', name: 'Outdoor Essentials', slug, description: 'Gear for your next adventure.', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800', isFeatured: true });
    return res.status(404).json({ error: 'Collection not found' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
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
  } catch {
    const product = fallbackProducts.find((item) => item.slug === req.params.slug);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  }
});

export default router;