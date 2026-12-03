export const MAX_QTY = 10;
const clamp = (n) => Math.max(0, Math.min(MAX_QTY, Math.trunc(Number(n)) || 0));

/** items: { [bookId]: quantity } */
export function cartReducer(items, action) {
  switch (action.type) {
    case "add":
      return { ...items, [action.id]: clamp((items[action.id] || 0) + (action.qty ?? 1)) };
    case "set": {
      const qty = clamp(action.qty);
      const { [action.id]: _removed, ...rest } = items;
      return qty === 0 ? rest : { ...rest, [action.id]: qty };
    }
    case "remove": {
      const { [action.id]: _removed, ...rest } = items;
      return rest;
    }
    case "clear":
      return {};
    default:
      return items;
  }
}

export const FREE_SHIPPING_FROM = 35;
export const FLAT_SHIPPING = 4.99;
export const TAX_RATE = 0.08;

/** Totals in cents-safe arithmetic. `lookup(id)` returns a book or undefined (unknown ids are ignored). */
export function cartTotals(items, lookup) {
  let subtotalCents = 0;
  let count = 0;
  for (const [id, qty] of Object.entries(items)) {
    const book = lookup(id);
    if (!book || qty <= 0) continue;
    subtotalCents += Math.round(book.price * 100) * qty;
    count += qty;
  }
  const shippingCents = count === 0 || subtotalCents >= FREE_SHIPPING_FROM * 100 ? 0 : Math.round(FLAT_SHIPPING * 100);
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  return {
    count,
    subtotal: subtotalCents / 100,
    shipping: shippingCents / 100,
    tax: taxCents / 100,
    total: (subtotalCents + shippingCents + taxCents) / 100,
    toFreeShipping: Math.max(0, (FREE_SHIPPING_FROM * 100 - subtotalCents) / 100),
  };
}

export function sanitizeStored(raw, isKnown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [id, qty] of Object.entries(raw)) if (isKnown(id) && clamp(qty) > 0) out[id] = clamp(qty);
  return out;
}
