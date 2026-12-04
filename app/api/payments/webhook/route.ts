import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import crypto from 'crypto';
import { markOrderPaidAndDeductInventory } from '../../../../lib/inventory';

// Single, consolidated webhook handler for Paystack events.
export async function POST(request: Request) {
  try {
    const secret = process.env.PAYSTACK_SECRET_KEY || '';
    const signature = request.headers.get('x-paystack-signature') || '';
    const bodyText = await request.text();

    if (!secret || !signature) return NextResponse.json({ error: 'Webhook authentication is not configured.' }, { status: 503 });
    const hash = crypto.createHmac('sha512', secret).update(bodyText).digest('hex');
    const received = Buffer.from(signature);
    const expected = Buffer.from(hash);
    if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
      console.warn('Invalid paystack signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const payload = JSON.parse(bodyText);
    const event = payload.event || payload.eventType || payload.type;
    const data = payload.data || payload.transaction || payload;

    // handle charge.success / transaction.success events
    if (event === 'charge.success' || event === 'transaction.success' || data.status === 'success') {
      const reference = data.reference || data.charge?.reference;
      if (reference) {
        // find order with this reference
        const order = await prisma.order.findFirst({ where: { paystackRef: reference } });
        const validZarAmount = order && Number(data.amount) === Math.round(order.total * 100) && data.currency === 'ZAR';
        if (order && !order.paid && validZarAmount) {
          await markOrderPaidAndDeductInventory(order.id, { provider: 'paystack', response: data });
          console.log('Order marked paid:', order.id);
        }
      }

      // fallback: try to use metadata.orderId if present
      const orderId = data.metadata?.orderId;
      if (orderId) {
        const existing = await prisma.order.findUnique({ where: { id: orderId } });
        const validZarAmount = existing && Number(data.amount) === Math.round(existing.total * 100) && data.currency === 'ZAR';
        if (existing && !existing.paid && validZarAmount) {
          await markOrderPaidAndDeductInventory(orderId, { provider: 'paystack', response: data });
          console.log('Order marked paid by metadata:', orderId);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('webhook error', err);
    return NextResponse.json({ error: 'webhook error' }, { status: 500 });
  }
}
