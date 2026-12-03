import { canTransition, computeTotals, mergeLines, restocksOnTransition } from '../src/orders/order-logic';

describe('order logic', () => {
  it('computes integer EGP totals', () => {
    expect(computeTotals([{ unitPrice: 1450, quantity: 2 }, { unitPrice: 1050, quantity: 1 }], 60)).toEqual({ subtotal: 3950, shippingFee: 60, total: 4010 });
  });
  it('allows only the forward status flow', () => {
    expect(canTransition('PENDING', 'CONFIRMED')).toBe(true);
    expect(canTransition('CONFIRMED', 'SHIPPED')).toBe(true);
    expect(canTransition('SHIPPED', 'DELIVERED')).toBe(true);
    expect(canTransition('PENDING', 'DELIVERED')).toBe(false);
    expect(canTransition('DELIVERED', 'CANCELLED')).toBe(false);
    expect(canTransition('CANCELLED', 'PENDING')).toBe(false);
    expect(canTransition('SHIPPED', 'CANCELLED')).toBe(false);
  });
  it('restocks only when cancelling an undelivered order', () => {
    expect(restocksOnTransition('PENDING', 'CANCELLED')).toBe(true);
    expect(restocksOnTransition('CONFIRMED', 'CANCELLED')).toBe(true);
    expect(restocksOnTransition('PENDING', 'CONFIRMED')).toBe(false);
  });
  it('merges duplicate variant lines', () => {
    expect(mergeLines([{ variantId: 'a', quantity: 1 }, { variantId: 'b', quantity: 2 }, { variantId: 'a', quantity: 3 }])).toEqual([
      { variantId: 'a', quantity: 4 }, { variantId: 'b', quantity: 2 },
    ]);
  });
});
