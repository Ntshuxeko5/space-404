import { prisma } from './prisma';

type PaidOrderUpdate = {
  provider: 'paystack' | 'payfast';
  response: unknown;
};

/** Mark a verified payment and decrement tracked size counts exactly once. */
export async function markOrderPaidAndDeductInventory(orderId: string, update: PaidOrderUpdate) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) throw new Error(`Paid order ${orderId} was not found.`);
    if (order.inventoryDeductedAt) return order;

    // Claim the inventory update inside the transaction so duplicate payment callbacks cannot sell twice.
    const claim = await tx.order.updateMany({
      where: { id: orderId, inventoryDeductedAt: null },
      data: { inventoryDeductedAt: new Date() },
    });
    if (claim.count === 0) {
      return (await tx.order.findUnique({ where: { id: orderId }, include: { items: true } }))!;
    }

    const requested = new Map<string, { productId: string; size: string; quantity: number }>();
    for (const item of order.items) {
      if (!item.size) continue;
      const key = `${item.productId}:${item.size}`;
      const line = requested.get(key) || { productId: item.productId, size: item.size, quantity: 0 };
      line.quantity += item.quantity;
      requested.set(key, line);
    }

    const products = new Map<string, Awaited<ReturnType<typeof tx.product.findUnique>>>();
    let stockNeedsReview = false;
    for (const line of requested.values()) {
      if (!products.has(line.productId)) {
        products.set(line.productId, await tx.product.findUnique({ where: { id: line.productId } }));
      }
      const product = products.get(line.productId);
      const stock = product?.stockBySize as Record<string, number> | undefined;
      if (typeof stock?.[line.size] === 'number' && stock[line.size] < line.quantity) stockNeedsReview = true;
    }

    if (!stockNeedsReview) {
      const stockByProduct = new Map<string, Record<string, number>>();
      for (const line of requested.values()) {
        const product = products.get(line.productId);
        const current = product?.stockBySize as Record<string, number> | undefined;
        if (!product || typeof current?.[line.size] !== 'number') continue; // Legacy products remain untracked until the admin sets counts.
        const next = stockByProduct.get(line.productId) || { ...current };
        next[line.size] -= line.quantity;
        stockByProduct.set(line.productId, next);
      }

      for (const [productId, stockBySize] of stockByProduct) {
        const product = products.get(productId)!;
        const inStock = product.sizes.some((size) => typeof stockBySize[size] === 'number'
          ? stockBySize[size] > 0
          : product.inStock);
        await tx.product.update({ where: { id: productId }, data: { stockBySize, inStock } });
      }
    }

    return tx.order.update({
      where: { id: orderId },
      data: {
        paid: true,
        paidAt: order.paidAt || new Date(),
        inventoryDeductedAt: new Date(),
        status: stockNeedsReview ? 'paid_stock_review' : 'paid',
        ...(update.provider === 'paystack' ? { paystackResponse: update.response as object } : { payfastResponse: update.response as object }),
      },
      include: { items: true },
    });
  });
}
