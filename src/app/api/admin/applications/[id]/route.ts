import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/lib/queries';
import { hashPassword } from '@/lib/auth';
import { err, guard, isRes, publish, uniqueSlug } from '@/lib/admin-api';

const schema = z.object({ action: z.enum(['approve', 'reject']) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await guard('ADMIN'); if (isRes(s)) return s;
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return err('Invalid action.', 422);
  const app = await db.shopApplication.findUnique({ where: { id: (await params).id } });
  if (!app || app.status !== 'PENDING') return err('Application not found or already reviewed.', 404);
  if (p.data.action === 'reject') {
    await db.shopApplication.update({ where: { id: app.id }, data: { status: 'REJECTED' } });
    return NextResponse.json({ ok: true });
  }
  const email = app.email.toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing?.role === 'ADMIN') return err('That email belongs to a super admin.', 409);
  // New managers get a one-time password, shown once to the super admin to pass on.
  const tempPassword = existing?.passwordHash ? null : randomBytes(6).toString('base64url');
  const owner = existing
    ? await db.user.update({ where: { id: existing.id }, data: { role: 'VENDOR', ...(tempPassword ? { passwordHash: hashPassword(tempPassword) } : {}) } })
    : await db.user.create({ data: { email, name: app.ownerName, phone: app.phone, role: 'VENDOR', passwordHash: hashPassword(tempPassword!) } });
  const files = (app.files ?? {}) as { cover?: string };
  await db.$transaction([
    db.shop.create({ data: { slug: uniqueSlug(app.shopName), name: app.shopName, address: app.address, city: app.city, district: app.district, phone: app.phone, email: app.email, registration: app.registration, panVat: app.panVat, coverUrl: files.cover, status: 'APPROVED', ownerId: owner.id } }),
    db.shopApplication.update({ where: { id: app.id }, data: { status: 'APPROVED' } }),
  ]);
  publish();
  return NextResponse.json({ ok: true, tempPassword, email });
}
