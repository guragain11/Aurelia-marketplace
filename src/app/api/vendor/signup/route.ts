import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/queries';
import { hashPassword, startSession } from '@/lib/auth';
import { uniqueSlug } from '@/lib/admin-api';

const schema = z.object({
  ownerName: z.string().trim().min(2), email: z.string().trim().toLowerCase().email(), password: z.string().min(8).max(100),
  phone: z.string().trim().regex(/^[+0-9\s-]{7,16}$/), shopName: z.string().trim().min(2), address: z.string().trim().min(5),
  city: z.string().trim().min(2), district: z.string().trim().min(2), registration: z.string().trim().min(3), panVat: z.string().trim().optional(),
});

// A shop owner creates their own account + shop. The shop stays PENDING (hidden from the public) until an admin approves it,
// but the owner can sign in at once and start adding products and branches.
export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Please check every field (password needs 8+ characters).', fields: p.error.flatten().fieldErrors }, { status: 422 });
  const d = p.data;
  if (await db.user.findUnique({ where: { email: d.email }, select: { id: true } })) return NextResponse.json({ error: 'An account with this email already exists. Please sign in.' }, { status: 409 });
  const user = await db.user.create({
    data: {
      email: d.email, name: d.ownerName, phone: d.phone, role: 'VENDOR', passwordHash: hashPassword(d.password),
      shops: { create: { slug: uniqueSlug(d.shopName), name: d.shopName, address: d.address, city: d.city, district: d.district, phone: d.phone, email: d.email, registration: d.registration, panVat: d.panVat || null, status: 'PENDING' } },
    },
  });
  await startSession(user.id);
  return NextResponse.json({ ok: true }, { status: 201 });
}
