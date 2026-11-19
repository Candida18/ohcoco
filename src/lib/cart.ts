export type CartLine = { id: string; qty: number };

export const MAX_QTY = 20;

/** Add a quantity of an item. Unavailable items are never added. */
export function addToCart(
  lines: CartLine[],
  id: string,
  qty: number,
  available: boolean,
): CartLine[] {
  if (!available || qty <= 0) return lines;
  const existing = lines.find((l) => l.id === id);
  if (existing) {
    return lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l));
  }
  return [...lines, { id, qty: Math.min(MAX_QTY, qty) }];
}

/** Set an exact quantity; zero or less removes the line. */
export function setLineQty(lines: CartLine[], id: string, qty: number): CartLine[] {
  if (qty <= 0) return lines.filter((l) => l.id !== id);
  return lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, qty) } : l));
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}

/** Subtotal using the current (possibly edited) price of each item. */
export function cartSubtotal(lines: CartLine[], priceOf: (id: string) => number): number {
  return lines.reduce((sum, l) => sum + priceOf(l.id) * l.qty, 0);
}

/** Parse a price typed into the menu editor. Whole rupees, 1 to 99,999. */
export function parsePriceInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  if (value < 1 || value > 99999) return null;
  return value;
}
