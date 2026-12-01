import { NextResponse } from 'next/server';
import { db } from '@/lib/queries';
import { canManageShop } from '@/lib/auth';
import { err, guard, isRes, publish } from '@/lib/admin-api';
import { productSchema } from '@/lib/admin-schemas';

type Ctx = { params: Promise<{ id: string }> };

const load = (id: string) => db.product.findUnique({ where: { id }, select: { id: true, shopId: true } });

export async function PATCH(req: Request, { params }: Ctx) {
  const s = await guard(); if (isRes(s)) return s;
  const cur = await load((await params).id);
  if (!cur) return err('Product not found.', 404);
  if (!canManageShop(s, cur.shopId)) return err('This product belongs to another shop.', 403);
  const p = productSchema.partial().safeParse(await req.json().catch(() => null));
  if (!p.success) return err('Please check the product details.', 422);
  const { categorySlug, shopId: _ignored, branchId, ...d } = p.data;
  if (branchId && !(await db.branch.findFirst({ where: { id: branchId, shopId: cur.shopId }, select: { id: true } }))) return err('Unknown branch for this shop.', 422);
  let categoryId: string | undefined;
  if (categorySlug) {
    const c = await db.category.findUnique({ where: { slug: categorySlug } });
    if (!c) return err('Unknown category.', 422);
    categoryId = c.id;
  }
  await db.product.update({ where: { id: cur.id }, data: { ...d, ...(branchId !== undefined ? { branchId: branchId || null } : {}), ...(categoryId ? { categoryId } : {}) } });
  publish();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: Ctx) {
  const s = await guard(); if (isRes(s)) return s;
  const cur = await load((await params).id);
  if (!cur) return err('Product not found.', 404);
  if (!canManageShop(s, cur.shopId)) return err('This product belongs to another shop.', 403);
  // Products that were ordered are kept (unpublished) so order history stays intact.
  if (await db.orderItem.count({ where: { productId: cur.id } })) {
    await db.product.update({ where: { id: cur.id }, data: { published: false } });
    publish();
    return NextResponse.json({ ok: true, unpublished: true });
  }
  await db.$transaction([db.wishlist.deleteMany({ where: { productId: cur.id } }), db.review.deleteMany({ where: { productId: cur.id } }), db.product.delete({ where: { id: cur.id } })]);
  publish();
  return NextResponse.json({ ok: true });
}
