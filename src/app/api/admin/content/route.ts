import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/queries';
import { err, guard, isRes, publish } from '@/lib/admin-api';

const schema = z.object({
  heroImage: z.string().trim().url().or(z.literal('')),
  partnerImage: z.string().trim().url().or(z.literal('')),
  reviews: z.array(z.object({
    name: z.string().trim().min(1).max(60), rating: z.number().int().min(1).max(5),
    text: z.string().trim().min(1).max(400), date: z.string().trim().max(30), shop: z.string().trim().max(80),
  })).max(12),
});

// Super admin: save the home page images and testimonials.
export async function PUT(req: Request) {
  const s = await guard('ADMIN'); if (isRes(s)) return s;
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return err('Image links must be full URLs and every review needs a name and text.', 422);
  await db.$transaction(Object.entries(p.data).map(([key, value]) =>
    db.siteContent.upsert({ where: { key }, update: { value }, create: { key, value } })));
  publish();
  return NextResponse.json({ ok: true });
}
