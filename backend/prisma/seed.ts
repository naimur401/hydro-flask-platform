import { PrismaClient } from '../src/generated/prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // ---------- 1. USERS ----------
  const isProduction = process.env.NODE_ENV === 'production';
  const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (isProduction && (!seedAdminPassword || seedAdminPassword.length < 16)) {
    throw new Error('Set SEED_ADMIN_PASSWORD to a unique value with at least 16 characters before production seeding.');
  }
  const passwordHash = await bcrypt.hash(seedAdminPassword || 'password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL || 'admin@hydrocommerce.com' },
    update: {},
    create: {
      email: process.env.SEED_ADMIN_EMAIL || 'admin@hydrocommerce.com',
      passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      emailVerified: true,
    },
  });

  const customer = isProduction ? null : await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      passwordHash,
      firstName: 'John',
      lastName: 'Doe',
      role: 'CUSTOMER',
      emailVerified: true,
    },
  });

  // ---------- 2. CATEGORIES ----------
  const catBottles = await prisma.category.upsert({
    where: { slug: 'water-bottles' },
    update: {},
    create: {
      name: 'Water Bottles',
      slug: 'water-bottles',
      description: 'Insulated stainless steel water bottles for every adventure.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600',
      sortOrder: 1,
    },
  });

  const catTumblers = await prisma.category.upsert({
    where: { slug: 'tumblers' },
    update: {},
    create: {
      name: 'Tumblers',
      slug: 'tumblers',
      description: 'Keep your drinks hot or cold with our premium tumblers.',
      image: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=600',
      sortOrder: 2,
    },
  });

  const catCoffee = await prisma.category.upsert({
    where: { slug: 'coffee-tea' },
    update: {},
    create: {
      name: 'Coffee & Tea',
      slug: 'coffee-tea',
      description: 'Coffee and tea accessories for the perfect brew.',
      image: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=600',
      sortOrder: 3,
    },
  });

  const catFoodJars = await prisma.category.upsert({
    where: { slug: 'food-jars' },
    update: {},
    create: {
      name: 'Food Jars',
      slug: 'food-jars',
      description: 'Insulated food jars for meals on the go.',
      image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600',
      sortOrder: 4,
    },
  });

  const catCoolers = await prisma.category.upsert({
    where: { slug: 'coolers' },
    update: {},
    create: {
      name: 'Coolers',
      slug: 'coolers',
      description: 'Hard and soft coolers for every outing.',
      image: 'https://images.unsplash.com/photo-1589802829985-817e51171b92?w=600',
      sortOrder: 5,
    },
  });

  const catAccessories = await prisma.category.upsert({
    where: { slug: 'accessories' },
    update: {},
    create: {
      name: 'Accessories',
      slug: 'accessories',
      description: 'Lids, boots, brushes and more.',
      image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600',
      sortOrder: 6,
    },
  });

  // ---------- 3. COLLECTIONS ----------
  const collectionOutdoor = await prisma.collection.upsert({
    where: { slug: 'outdoor-essentials' },
    update: {},
    create: {
      name: 'Outdoor Essentials',
      slug: 'outdoor-essentials',
      description: 'Gear for your next adventure.',
      image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=600',
      isFeatured: true,
    },
  });

  const collectionNew = await prisma.collection.upsert({
    where: { slug: 'new-arrivals' },
    update: { description: 'Discover the latest featured products.' },
    create: {
      name: 'New Arrivals',
      slug: 'new-arrivals',
      description: 'Discover the latest featured products.',
      image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600',
      isFeatured: true,
    },
  });

  // ---------- 4. PRODUCTS ----------
  const productsData = [
    {
      name: 'Wide Mouth 32 oz',
      slug: 'wide-mouth-32-oz',
      subtitle: 'Insulated Stainless Steel Water Bottle',
      description: 'Our bestselling wide mouth bottle. TempShield™ insulation keeps drinks cold up to 24 hours.',
      shortDescription: 'Cold 24h / Hot 12h',
      price: 4495,
      compareAtPrice: 5495,
      sku: 'WM32-BLK',
      status: 'ACTIVE' as const,
      isFeatured: true,
      categoryId: catBottles.id,
      tags: ['bestseller', 'insulated'],
      images: [
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800',
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&sat=-100',
      ],
      variants: [
        { name: 'Black', sku: 'WM32-BLK', price: 4495, color: 'Black', capacity: '32 oz' },
        { name: 'White', sku: 'WM32-WHT', price: 4495, color: 'White', capacity: '32 oz' },
        { name: 'Cobalt', sku: 'WM32-CBL', price: 4695, color: 'Blue', capacity: '32 oz' },
      ],
    },
    {
      name: 'Standard Mouth 21 oz',
      slug: 'standard-mouth-21-oz',
      subtitle: 'Lightweight Insulated Bottle',
      description: 'Perfect for everyday hydration. Fits in most cup holders.',
      shortDescription: 'Cold 24h / Hot 12h',
      price: 3295,
      sku: 'SM21-BLK',
      status: 'ACTIVE' as const,
      isFeatured: true,
      categoryId: catBottles.id,
      tags: ['everyday'],
      images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800'],
      variants: [
        { name: 'Black', sku: 'SM21-BLK', price: 3295, color: 'Black', capacity: '21 oz' },
        { name: 'Pacific', sku: 'SM21-PAC', price: 3295, color: 'Blue', capacity: '21 oz' },
      ],
    },
    {
      name: 'Coffee Tumbler 12 oz',
      slug: 'coffee-tumbler-12-oz',
      subtitle: 'Insulated Coffee Tumbler',
      description: 'Your morning coffee stays hot for hours.',
      shortDescription: 'Hot 6h / Cold 12h',
      price: 2795,
      sku: 'CT12-BLK',
      status: 'ACTIVE' as const,
      isFeatured: true,
      categoryId: catCoffee.id,
      tags: ['coffee'],
      images: ['https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=800'],
      variants: [
        { name: 'Black', sku: 'CT12-BLK', price: 2795, color: 'Black', capacity: '12 oz' },
        { name: 'White', sku: 'CT12-WHT', price: 2795, color: 'White', capacity: '12 oz' },
      ],
    },
    {
      name: 'Insulated Food Jar 16 oz',
      slug: 'insulated-food-jar-16-oz',
      subtitle: 'Stainless Steel Food Jar',
      description: 'Keeps food hot or cold. Leak-proof lid.',
      shortDescription: 'Hot 6h / Cold 24h',
      price: 3995,
      sku: 'FJ16-BLK',
      status: 'ACTIVE' as const,
      isFeatured: true,
      categoryId: catFoodJars.id,
      tags: ['food'],
      images: ['https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800'],
      variants: [
        { name: 'Black', sku: 'FJ16-BLK', price: 3995, color: 'Black', capacity: '16 oz' },
      ],
    },
    {
      name: 'Hard Cooler 20L',
      slug: 'hard-cooler-20l',
      subtitle: 'Insulated Hard Cooler',
      description: 'Keeps ice for days. Rugged construction.',
      shortDescription: 'Ice retention 3 days',
      price: 19995,
      sku: 'HC20-GRY',
      status: 'ACTIVE' as const,
      isFeatured: true,
      categoryId: catCoolers.id,
      tags: ['cooler'],
      images: ['https://images.unsplash.com/photo-1589802829985-817e51171b92?w=800'],
      variants: [
        { name: 'Grey', sku: 'HC20-GRY', price: 19995, color: 'Grey', capacity: '20L' },
      ],
    },
    {
      name: 'Flex Boot',
      slug: 'flex-boot',
      subtitle: 'Silicone Bottle Boot',
      description: 'Protects your bottle from dents and scratches.',
      shortDescription: 'Fits 32 oz wide mouth',
      price: 895,
      sku: 'FB-32-BLK',
      status: 'ACTIVE' as const,
      categoryId: catAccessories.id,
      tags: ['accessory'],
      images: ['https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800'],
      variants: [
        { name: 'Black', sku: 'FB-32-BLK', price: 895, color: 'Black' },
      ],
    },
  ];

  for (const p of productsData) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        subtitle: p.subtitle,
        description: p.description,
        shortDescription: p.shortDescription,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        sku: p.sku,
        status: p.status,
        isFeatured: p.isFeatured,
        tags: p.tags,
        productCategories: { create: { categoryId: p.categoryId } },
        images: {
          create: p.images.map((url, i) => ({
            url,
            alt: p.name,
            sortOrder: i,
            isPrimary: i === 0,
          })),
        },
        variants: {
          create: p.variants,
        },
      },
    });

    // Keep stock levels intact when the seed is rerun.
    const productInventory = await prisma.inventory.findFirst({
      where: { productId: product.id, variantId: null },
    });
    if (!productInventory) {
      await prisma.inventory.create({
        data: {
          productId: product.id,
          quantity: p.variants.reduce((total) => total + 50, 0),
          lowStock: 5,
        },
      });
    }
    for (const v of p.variants) {
      const variant = await prisma.productVariant.findUnique({ where: { sku: v.sku } });
      if (variant) {
        await prisma.inventory.upsert({
          where: { variantId: variant.id },
          update: {},
          create: {
            productId: product.id,
            variantId: variant.id,
            quantity: 50,
            lowStock: 5,
          },
        });
      }
    }

    // Link to featured collections
    if (p.isFeatured) {
      await prisma.productCollection.upsert({
        where: { productId_collectionId: { productId: product.id, collectionId: collectionOutdoor.id } },
        update: {},
        create: { productId: product.id, collectionId: collectionOutdoor.id },
      });
    }
  }

  // ---------- 5. COUPONS ----------
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      description: '10% off your first order',
      type: 'PERCENTAGE',
      value: 10,
      minPurchase: 2000,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: 'SAVE20' },
    update: {},
    create: {
      code: 'SAVE20',
      description: '20% off orders over $100',
      type: 'PERCENTAGE',
      value: 20,
      minPurchase: 10000,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: 'FREESHIP' },
    update: {},
    create: {
      code: 'FREESHIP',
      description: '$5 off shipping',
      type: 'FIXED_AMOUNT',
      value: 500,
      isActive: true,
    },
  });

  // ---------- 6. REVIEWS ----------
  const firstProduct = await prisma.product.findUnique({ where: { slug: 'wide-mouth-32-oz' } });
  if (firstProduct && customer) {
    await prisma.review.upsert({
      where: { productId_userId: { productId: firstProduct.id, userId: customer.id } },
      update: {},
      create: {
        productId: firstProduct.id,
        userId: customer.id,
        rating: 5,
        title: 'Best bottle I own!',
        comment: 'Keeps my water ice cold all day. Highly recommend.',
        isVerified: true,
        isApproved: true,
      },
    });

    // Update product rating
    await prisma.product.update({
      where: { id: firstProduct.id },
      data: { ratingAvg: 5.0, ratingCount: 1 },
    });
  }

  // ---------- 7. BANNERS ----------
  await prisma.banner.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      title: 'Free Shipping on Orders $49+',
      subtitle: 'Limited time offer',
      placement: 'announcement',
      isActive: true,
      sortOrder: 1,
    },
  });

  await prisma.banner.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      title: 'Summer Sale — Up to 30% Off',
      subtitle: 'Shop our best-selling bottles and tumblers',
      image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1600',
      link: '/sale',
      placement: 'homepage_hero',
      isActive: true,
      sortOrder: 1,
    },
  });

  // ---------- 8. FAQ ----------
  const faqs = [
    { question: 'How long do Hydro Flask bottles keep drinks cold?', answer: 'Up to 24 hours with TempShield™ insulation.', category: 'Product', sortOrder: 1 },
    { question: 'What is your return policy?', answer: 'We offer a 30-day return policy on unused items.', category: 'Returns', sortOrder: 2 },
    { question: 'Do you ship internationally?', answer: 'Currently we ship within the US only.', category: 'Shipping', sortOrder: 3 },
  ];

  for (const f of faqs) {
    await prisma.fAQ.upsert({
      where: { id: `00000000-0000-0000-0000-00000000000${f.sortOrder}` },
      update: {},
      create: { id: `00000000-0000-0000-0000-00000000000${f.sortOrder}`, ...f },
    });
  }

  console.log('✅ Seed complete!');
  if (!isProduction) {
    console.log('👤 Admin: admin@hydrocommerce.com / password123');
    console.log('👤 Customer: customer@example.com / password123');
  } else {
    console.log(`👤 Admin: ${process.env.SEED_ADMIN_EMAIL || 'admin@hydrocommerce.com'}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

