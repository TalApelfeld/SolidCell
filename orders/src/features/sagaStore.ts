// orders/features/sagaStore.ts
type Ctx = { items: { sku: string; qty: number }[]; customerId: string };
const mem = new Map<string, Ctx>();

export function put(orderId: string, ctx: Ctx) {
  mem.set(orderId, ctx);
}
export function get(orderId: string) {
  return mem.get(orderId) ?? null;
}
export function drop(orderId: string) {
  mem.delete(orderId);
}
