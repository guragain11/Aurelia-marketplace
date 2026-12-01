import { NextResponse } from 'next/server';
import { db } from '@/lib/queries';
import { orderInclude, toOrder } from '@/lib/orders';

// Cancel an order that has not been packed yet, and return its stock.
export async function DELETE(_req: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  if (!/^AUR-[0-9A-F]{8}$/.test(number)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const order = await db.order.findUnique({ where: { number }, include: orderInclude });
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (order.status !== 'PENDING' && order.status !== 'CONFIRMED') {
    return NextResponse.json({ error: 'This order can no longer be cancelled.' }, { status: 409 });
  }
  const updated = await db.$transaction(async (tx) => {
    for (const i of order.items) await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.qty } } });
    await tx.orderItem.updateMany({ where: { orderId: order.id }, data: { status: 'CANCELLED' } });
    return tx.order.update({ where: { id: order.id }, data: { status: 'CANCELLED' }, include: orderInclude });
  });
  return NextResponse.json(toOrder(updated));
}
