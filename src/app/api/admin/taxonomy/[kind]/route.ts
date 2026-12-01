import { NextResponse } from 'next/server';
import { err, guard, isRes, model, publish, slugify } from '@/lib/admin-api';
import { taxonomySchema } from '@/lib/admin-schemas';

// Categories and homepage collections share one shape; `kind` is "categories" or "collections".

export async function POST(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const s = await guard('ADMIN'); if (isRes(s)) return s;
  const m = model((await params).kind);
  if (!m) return err('Not found.', 404);
  const p = taxonomySchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return err('Enter a name (and a full image URL if you add one).', 422);
  const slug = slugify(p.data.name);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = m as any;
  if (await t.findUnique({ where: { slug } })) return err('That name already exists.', 409);
  await t.create({ data: { ...p.data, slug, sortOrder: p.data.sortOrder ?? (await t.count()) } });
  publish();
  return NextResponse.json({ ok: true }, { status: 201 });
}
