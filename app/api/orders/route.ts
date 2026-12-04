import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { verifyToken } from '../../../lib/auth';

function sessionFrom(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  return token ? verifyToken(token) as { id?: string; email?: string; isAdmin?: boolean } | null : null;
}

function orderDetails() {
  return { items: { include: { product: { select: { name: true, imageUrl: true } } } } };
}

function publicOrder(order: any) {
  const { paystackResponse, payfastResponse, payfastToken, paystackRef, payfastMp, userId, ...safeOrder } = order;
  return safeOrder;
}

export async function POST(request: Request) {
  const user = sessionFrom(request);
  try {
    const body = await request.json();
    const { items, shipping, customerEmail } = body;
    if (!Array.isArray(items) || items.length === 0) return NextResponse.json({ error: 'Your bag is empty.' }, { status: 400 });

    const email = (user?.email || (typeof customerEmail === 'string' ? customerEmail : '')).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
    const requiredShipping = ['name', 'phone', 'address1', 'city', 'region', 'postalCode', 'country'];
    if (requiredShipping.some((key) => typeof shipping?.[key] !== 'string' || !shipping[key].trim())) {
      return NextResponse.json({ error: 'Complete all required delivery details.' }, { status: 400 });
    }
    if (shipping.country.trim().toLowerCase() !== 'south africa') return NextResponse.json({ error: 'We currently deliver within South Africa only.' }, { status: 400 });

    const productIds = Array.from(new Set(items.map((item: any) => item?.productId).filter((id: unknown) => typeof id === 'string')));
    if (productIds.length !== items.length && items.some((item: any) => !item?.productId)) return NextResponse.json({ error: 'Invalid bag items.' }, { status: 400 });
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const productMap = new Map(products.map((product) => [product.id, product]));
    const requestedStock = new Map<string, { product: typeof products[number]; size: string; quantity: number }>();
    const orderItems = [] as { productId: string; size: string; quantity: number; price: number }[];
    let subtotal = 0;

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) return NextResponse.json({ error: 'A product in your bag is no longer available.' }, { status: 409 });
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) return NextResponse.json({ error: 'Each quantity must be between 1 and 20.' }, { status: 400 });
      const size = typeof item.size === 'string' ? item.size : '';
      if (product.sizes.length && !product.sizes.includes(size)) return NextResponse.json({ error: `${product.name} has an invalid size selection.` }, { status: 400 });
      const stock = product.stockBySize as Record<string, number> | null;
      if (size) {
        const key = `${product.id}:${size}`;
        const previous = requestedStock.get(key);
        requestedStock.set(key, { product, size, quantity: (previous?.quantity || 0) + item.quantity });
      }
      subtotal += product.price * item.quantity;
      orderItems.push({ productId: product.id, size, quantity: item.quantity, price: product.price });
    }

    for (const { product, size, quantity } of requestedStock.values()) {
      const stock = product.stockBySize as Record<string, number> | null;
      if (typeof stock?.[size] === 'number' && stock[size] < quantity) return NextResponse.json({ error: `${product.name} in size ${size} no longer has enough stock.` }, { status: 409 });
      if (typeof stock?.[size] !== 'number' && !product.inStock) return NextResponse.json({ error: `${product.name} is currently unavailable.` }, { status: 409 });
    }

    // Keep the current storefront shipping rule authoritative on the server.
    const shippingCost = subtotal > 500 ? 0 : 25;
    const order = await prisma.order.create({
      data: {
        userId: user?.id || null,
        customerEmail: email,
        total: subtotal + shippingCost,
        shippingName: shipping.name.trim(),
        shippingPhone: shipping.phone.trim(),
        shippingAddress1: shipping.address1.trim(),
        shippingAddress2: typeof shipping.address2 === 'string' ? shipping.address2.trim() : null,
        shippingCity: shipping.city.trim(),
        shippingRegion: shipping.region.trim(),
        shippingPostalCode: shipping.postalCode.trim(),
        shippingCountry: shipping.country.trim(),
        items: { create: orderItems },
      },
      include: orderDetails(),
    });
    return NextResponse.json(publicOrder(order), { status: 201 });
  } catch (error) {
    console.error('Create order error', error);
    return NextResponse.json({ error: 'Could not create your order. Please try again.' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const email = url.searchParams.get('email')?.trim().toLowerCase();
  const user = sessionFrom(request);

  if (id) {
    const order = await prisma.order.findUnique({ where: { id }, include: orderDetails() });
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (!user?.isAdmin && !(user?.id && order.userId === user.id) && !(email && order.customerEmail?.toLowerCase() === email)) {
      return NextResponse.json({ error: 'Order and email do not match.' }, { status: 401 });
    }
    return NextResponse.json(publicOrder(order));
  }

  if (!user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: user.isAdmin ? undefined : { userId: user.id },
    include: orderDetails(),
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(orders.map(publicOrder));
}

export async function PATCH(request: Request) {
  const user = sessionFrom(request);
  if (!user?.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id, status, trackingCarrier, trackingNumber } = await request.json();
    const allowedStatuses = ['paid', 'processing', 'shipped', 'delivered', 'cancelled', 'paid_stock_review'];
    if (typeof id !== 'string' || !allowedStatuses.includes(status)) return NextResponse.json({ error: 'Invalid order update.' }, { status: 400 });
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (!existing.paid && status !== 'cancelled') return NextResponse.json({ error: 'Only paid orders can be fulfilled.' }, { status: 409 });
    if (status === 'shipped' && (!String(trackingCarrier || '').trim() || !String(trackingNumber || '').trim())) {
      return NextResponse.json({ error: 'Add a carrier and tracking number before marking an order shipped.' }, { status: 400 });
    }
    const order = await prisma.order.update({
      where: { id },
      data: {
        status,
        trackingCarrier: trackingCarrier ? String(trackingCarrier).trim().slice(0, 100) : null,
        trackingNumber: trackingNumber ? String(trackingNumber).trim().slice(0, 150) : null,
        ...(status === 'shipped' ? { shippedAt: existing.shippedAt || new Date() } : {}),
        ...(status === 'delivered' ? { deliveredAt: new Date() } : {}),
      },
      include: orderDetails(),
    });
    return NextResponse.json(order);
  } catch (error) {
    console.error('Order update error', error);
    return NextResponse.json({ error: 'Could not update the order.' }, { status: 500 });
  }
}
