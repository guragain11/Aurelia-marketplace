import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/queries';
import { startSession, verifyPassword } from '@/lib/auth';

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Enter your email and password.' }, { status: 422 });
  const u = await db.user.findUnique({ where: { email: p.data.email } });
  const ok = !!u && (u.role === 'ADMIN' || u.role === 'VENDOR') && verifyPassword(p.data.password, u.passwordHash);
  if (!ok) return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
  await startSession(u!.id);
  return NextResponse.json({ ok: true, role: u!.role });
}
