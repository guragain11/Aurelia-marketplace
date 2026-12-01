import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { db } from '@/lib/queries';
import { COD_CITIES, orderInclude, orderInputSchema, toOrder } from '@/lib/orders';

// Create an order. Prices and availability are always taken from the database, never from the client.
export async function POST(req: Request) {
  const parsed = orderInputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please check your details and try again.' }, { status: 422 });
  const { customer, payment, lines } = parsed.data;
  if (payment === 'cod' && !COD_CITIES.includes(customer.city)) {
    return NextResponse.json({ error: 'Cash on delivery is not available in this city.' }, { status: 422 });
  }

  const products = await db.product.findMany({
    where: { slug: { in: lines.map((l) => l.slug) }, published: true, shop: { status: 'APPROVED' } },
  });
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  for (const l of lines) {
    const p = bySlug.get(l.slug);
    if (!p) return NextResponse.json({ error: 'An item in your cart is no longer available.' }, { status: 409 });
    if (p.stock < l.qty) return NextResponse.json({ error: `Only ${p.stock} of ${p.name} left in stock.` }, { status: 409 });
  }

  const total = lines.reduce((n, l) => n + bySlug.get(l.slug)!.price * l.qty, 0);
  const number = 'AUR-' + randomBytes(4).toString('hex').toUpperCase();
  const status = payment === 'cod' ? 'CONFIRMED' : 'PENDING';

  try {
    const order = await db.$transaction(async (tx) => {
      for (const l of lines) {
        const r = await tx.product.updateMany({ where: { slug: l.slug, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
        if (r.count === 0) throw new Error('STOCK');
      }
      return tx.order.create({
        data: {
          number, payment: payment === 'cod' ? 'COD' : 'BANK_TRANSFER', status, total, address: customer,
          items: {
            create: lines.map((l) => {
              const p = bySlug.get(l.slug)!;
              return { productId: p.id, shopId: p.shopId, branchId: p.branchId, size: l.size, qty: l.qty, price: p.price, status };
            }),
          },
        },
        include: orderInclude,
      });
    });
    revalidateTag('catalog'); // stock changed
    return NextResponse.json(toOrder(order), { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === 'STOCK') return NextResponse.json({ error: 'Stock changed while ordering. Please review your cart.' }, { status: 409 });
    return NextResponse.json({ error: 'Could not place the order. Please try again.' }, { status: 500 });
  }
}

// Look up orders by their reference numbers (the numbers are unguessable and kept on the customer's device).
export async function GET(req: Request) {
  const numbers = (new URL(req.url).searchParams.get('numbers') ?? '').split(',').filter((n) => /^AUR-[0-9A-F]{8}$/.test(n)).slice(0, 50);
  if (!numbers.length) return NextResponse.json([]);
  const rows = await db.order.findMany({ where: { number: { in: numbers } }, include: orderInclude, orderBy: { createdAt: 'desc' } });
  return NextResponse.json(rows.map(toOrder));
}
