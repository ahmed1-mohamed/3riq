import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { DEFAULT_SHIPPING, governorateName } from '../src/shipping/governorates';

const prisma = new PrismaClient();
const SIZES = ['S', 'M', 'L', 'XL'];

const products = [
  { slug: 'oversized-hoodie', name: 'Oversized Hoodie', category: 'hoodies', price: 1450,
    description: 'Heavyweight Egyptian cotton fleece, dropped shoulder, relaxed fit. Built to last winters.',
    descriptionAr: 'قطن مصري تقيل، قصة أوفر سايز مريحة. معمول يعيش أكتر من موسم.',
    colors: ['Black', 'Sand'] },
  { slug: 'regular-hoodie', name: 'Regular Hoodie', category: 'hoodies', price: 1250,
    description: 'The everyday hoodie. Clean cut, dense knit, no loud logos.',
    descriptionAr: 'الهودي اليومي. قصة نضيفة وخامة كثيفة من غير لوجوهات زيادة.',
    colors: ['Black', 'Olive'] },
  { slug: 'zipper-hoodie', name: 'Zipper Hoodie', category: 'hoodies', price: 1550,
    description: 'Full zip with a structured collar and metal hardware.',
    descriptionAr: 'سوستة كاملة وياقة ثابتة وإكسسوارات معدن.',
    colors: ['Charcoal', 'Sand'] },
  { slug: 'sweatpants', name: 'Sweatpants', category: 'sweatpants', price: 1050,
    description: 'Tapered fit in brushed cotton. Pairs with every hoodie we make.',
    descriptionAr: 'قصة ضيقة من تحت وقطن مبطّن ناعم. بتلبس مع كل هوديز 3Riq.',
    colors: ['Black', 'Charcoal'] },
];

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@3riq.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMe123!';
  await prisma.user.upsert({
    where: { email }, update: {},
    create: { email, name: '3Riq Admin', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
  });

  for (const [k, price] of Object.entries(DEFAULT_SHIPPING)) {
    const governorate = governorateName(k);
    await prisma.shippingRate.upsert({ where: { governorate }, update: {}, create: { governorate, price } });
  }

  for (const p of products) {
    const { colors, ...data } = p;
    const code = p.slug.split('-').map((w) => w[0].toUpperCase()).join('');
    const variants = colors.flatMap((color) =>
      SIZES.map((size) => ({ size, color, sku: `${code}-${color.slice(0, 3).toUpperCase()}-${size}`, stock: 25 })));
    await prisma.product.upsert({
      where: { slug: p.slug }, update: {},
      create: { ...data, images: [], variants: { create: variants } },
    });
  }
  console.log(`Seeded admin (${email}), ${Object.keys(DEFAULT_SHIPPING).length} shipping rates, ${products.length} products.`);
}

main().finally(() => prisma.$disconnect());
