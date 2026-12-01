import { NextResponse } from 'next/server';
import { db } from '@/lib/queries';
import { canManageShop } from '@/lib/auth';
import { err, guard, isRes, publish, uniqueSlug } from '@/lib/admin-api';
import { productSchema } from '@/lib/admin-schemas';

export async function POST(req: Request) {
  const s = await guard(); if (isRes(s)) return s;
  const p = productSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return err('Please check the product details (image links must be full URLs).', 422);
  const { categorySlug, shopId: want, branchId, ...d } = p.data;
  const shopId = want ?? s.shopIds[0];
  if (!shopId || !canManageShop(s, shopId)) return err('Choose one of your shops.', 403);
  if (branchId && !(await db.branch.findFirst({ where: { id: branchId, shopId }, select: { id: true } }))) return err('Unknown branch for this shop.', 422);
  const category = await db.category.findUnique({ where: { slug: categorySlug } });
  if (!category) return err('Unknown category.', 422);
  const first = await db.product.findFirst({ orderBy: { sortOrder: 'asc' }, select: { sortOrder: true } });
  const row = await db.product.create({ data: { ...d, slug: uniqueSlug(d.name), shopId, branchId: branchId || null, categoryId: category.id, sortOrder: (first?.sortOrder ?? 0) - 1 } });
  publish();
  return NextResponse.json({ id: row.id, slug: row.slug }, { status: 201 });
}
