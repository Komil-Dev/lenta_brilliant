// Pure helpers (no I/O), unit-tested.
export const digits = (s) => String(s ?? "").replace(/\D/g, "");
// Two phone numbers match when their last 9 digits are equal (ignores +998 / spaces / dashes).
export function phoneMatches(a, b) {
  const x = digits(a), y = digits(b);
  return x.length >= 9 && y.length >= 9 && x.slice(-9) === y.slice(-9);
}
// Public, minimal view of an order for the tracking page (no contact details, no notes).
export function publicOrder(o) {
  return {
    order_number: o.order_number, status: o.status, created_date: o.created_date,
    total: o.total, delivery_fee: o.delivery_fee,
    items: (o.items || []).map((i) => ({ name: i.name, color: i.color, quantity: i.quantity, price: i.price, image: i.image }))
  };
}
