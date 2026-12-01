import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  categorySlug: z.string().min(1),
  shopId: z.string().optional(),
  branchId: z.string().nullable().optional(),
  description: z.string().trim().min(5).max(4000),
  price: z.number().int().min(0),
  compareAt: z.number().int().min(0).nullable().optional(),
  material: z.string().trim().min(1),
  purity: z.string().trim().min(1),
  weightGrams: z.number().min(0),
  stone: z.string().trim().nullable().optional(),
  sizes: z.array(z.string().trim().min(1)).max(30).default([]),
  stock: z.number().int().min(0),
  collection: z.string().trim().nullable().optional(),
  images: z.array(z.string().trim().url()).max(10).default([]),
  badge: z.string().trim().max(30).nullable().optional(),
  published: z.boolean().default(true),
});

export const branchSchema = z.object({ name: z.string().trim().min(2).max(80), address: z.string().trim().min(3).max(200), city: z.string().trim().min(2).max(60), phone: z.string().trim().max(20).nullable().optional() });

export const taxonomySchema = z.object({
  name: z.string().trim().min(2).max(80),
  blurb: z.string().trim().max(300).nullable().optional(),
  image: z.string().trim().url().nullable().optional(),
  sortOrder: z.number().int().optional(),
});
