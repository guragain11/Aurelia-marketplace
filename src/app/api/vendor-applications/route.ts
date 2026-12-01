import { NextResponse } from 'next/server';
import { db } from '@/lib/queries';
import { vendorApplicationSchema } from '@/lib/vendor-schema';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = vendorApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  const { files, panVat, ...rest } = parsed.data;
  try {
    await db.shopApplication.create({ data: { ...rest, panVat: panVat || null, files: files ?? undefined } });
  } catch {
    return NextResponse.json({ error: 'Could not save your application. Please try again.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
