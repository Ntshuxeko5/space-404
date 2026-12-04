import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { markOrderPaidAndDeductInventory } from '../../../../lib/inventory';

function checkoutOrder(order: any) {
  const { paystackResponse, payfastResponse, payfastToken, paystackRef, payfastMp, userId, ...safeOrder } = order;
  return safeOrder;
}

export async function POST(request: Request) {
  const body = await request.json();
  const { reference, mp, provider } = body;

  if (provider === 'payfast' || mp) {
    if (!mp) return NextResponse.json({ error: 'Missing mp' }, { status: 400 });
    try {
      const order = await prisma.order.findFirst({
        where: { payfastMp: mp },
        include: { items: true },
      });
      if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      return NextResponse.json({ ok: true, order: checkoutOrder(order), provider: 'payfast' });
    } catch (err: any) {
      console.error('PayFast verify error', err);
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
  }

  if (!reference) return NextResponse.json({ error: 'Missing reference' }, { status: 400 });

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: 'Paystack key not configured' }, { status: 500 });

  try {
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const data = await res.json();
    if (!data || !data.status) return NextResponse.json({ error: 'Verify failed', detail: data }, { status: 500 });

    const orderId = data.data?.metadata?.orderId;
    if (!orderId) return NextResponse.json({ error: 'Order metadata missing' }, { status: 400 });

    const pendingOrder = await prisma.order.findUnique({ where: { id: orderId } });
    if (!pendingOrder || pendingOrder.paystackRef !== reference) return NextResponse.json({ error: 'Payment reference does not match this order.' }, { status: 409 });
    if (data.data.status === 'success' && (Number(data.data.amount) !== Math.round(pendingOrder.total * 100) || data.data.currency !== 'ZAR')) {
      return NextResponse.json({ error: 'Verified payment currency or amount does not match the order.' }, { status: 409 });
    }

    const paid = data.data.status === 'success';
    if (paid) {
      await markOrderPaidAndDeductInventory(orderId, { provider: 'paystack', response: data });
    } else {
      await prisma.order.update({ where: { id: orderId }, data: { paid: false, paidAt: null, paystackResponse: data } });
    }

    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
    return NextResponse.json({ ok: true, order: checkoutOrder(order), provider: 'paystack' });
  } catch (err: any) {
    console.error('Paystack verify error', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
