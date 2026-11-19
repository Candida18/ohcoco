import { describe, expect, it } from "vitest";

import { addToCart, cartCount, cartSubtotal, parsePriceInput, setLineQty } from "@/lib/cart";

describe("cart rules", () => {
  it("does not add an item that is marked unavailable", () => {
    expect(addToCart([], "oreo-crunch", 1, false)).toEqual([]);
  });

  it("adds to the existing line instead of duplicating it", () => {
    const once = addToCart([], "oreo-crunch", 1, true);
    const twice = addToCart(once, "oreo-crunch", 2, true);
    expect(twice).toEqual([{ id: "oreo-crunch", qty: 3 }]);
    expect(cartCount(twice)).toBe(3);
  });

  it("removes a line when its quantity is set to zero", () => {
    const lines = [{ id: "nutty-affair", qty: 2 }];
    expect(setLineQty(lines, "nutty-affair", 0)).toEqual([]);
  });

  it("totals the cart with the edited price, not the original", () => {
    const lines = [
      { id: "oreo-crunch", qty: 2 },
      { id: "snick-treat", qty: 1 },
    ];
    const prices: Record<string, number> = { "oreo-crunch": 200, "snick-treat": 179 };
    expect(cartSubtotal(lines, (id) => prices[id] ?? 0)).toBe(579);
  });
});

describe("price editor", () => {
  it("accepts whole rupee amounts", () => {
    expect(parsePriceInput(" 249 ")).toBe(249);
  });

  it("rejects zero, negatives, decimals and text", () => {
    expect(parsePriceInput("0")).toBeNull();
    expect(parsePriceInput("-10")).toBeNull();
    expect(parsePriceInput("12.5")).toBeNull();
    expect(parsePriceInput("abc")).toBeNull();
  });
});
