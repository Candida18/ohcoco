import { describe, expect, it } from "vitest";

import { resolveAddToCart, type ShopContext } from "@/lib/chat-context";

const shop: ShopContext = {
  products: [
    { id: "oreo-crunch", name: "Oreo Crunch", kind: "flavour", description: "", notes: [], contents: [], price: 149, available: true },
    { id: "snick-treat", name: "Snick Treat", kind: "flavour", description: "", notes: [], contents: [], price: 179, available: false },
  ],
  cart: [],
  orders: [],
};

describe("chat helper adding to cart", () => {
  it("adds an in-stock product with the asked quantity", () => {
    expect(resolveAddToCart(shop, "oreo-crunch", 2)).toEqual({ ok: true, productId: "oreo-crunch", name: "Oreo Crunch", quantity: 2 });
  });
  it("refuses sold-out products", () => {
    expect(resolveAddToCart(shop, "snick-treat", 1).ok).toBe(false);
  });
  it("refuses products that are not on the menu", () => {
    expect(resolveAddToCart(shop, "mango-magic", 1).ok).toBe(false);
  });
  it("caps quantity at 20 and at least 1", () => {
    expect(resolveAddToCart(shop, "oreo-crunch", 50)).toMatchObject({ quantity: 20 });
    expect(resolveAddToCart(shop, "oreo-crunch", 0)).toMatchObject({ quantity: 1 });
  });
});
