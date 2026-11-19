import { z } from "zod/v4";

/** Snapshot of the shop, sent by the browser with every chat message (all app data lives on the phone). */
export const shopContextSchema = z.object({
  products: z
    .array(
      z.object({
        id: z.string().max(60),
        name: z.string().max(80),
        kind: z.enum(["flavour", "combo"]),
        description: z.string().max(400),
        notes: z.array(z.string().max(60)).max(8),
        contents: z.array(z.string().max(80)).max(12),
        price: z.number().int().min(0).max(99999),
        available: z.boolean(),
      }),
    )
    .max(40),
  cart: z.array(z.object({ id: z.string().max(60), qty: z.number().int().min(1).max(999) })).max(40),
  orders: z
    .array(
      z.object({
        id: z.string().max(20),
        createdAt: z.string().max(40),
        lines: z
          .array(z.object({ name: z.string().max(80), qty: z.number().int(), price: z.number() }))
          .max(40),
        total: z.number(),
        payment: z.enum(["cod", "upi"]),
        address: z.string().max(300),
      }),
    )
    .max(10),
});

export type ShopContext = z.infer<typeof shopContextSchema>;

export type ShowProductsOutput = { productIds: string[] };
export type AddToCartOutput =
  | { ok: true; productId: string; name: string; quantity: number }
  | { ok: false; reason: string };
export type ShowOrderOutput = { found: boolean; orderId: string };

/** The assistant can only add real, in-stock products, 1–20 at a time. */
export function resolveAddToCart(shop: ShopContext, productId: string, quantity: number): AddToCartOutput {
  const product = shop.products.find((p) => p.id === productId);
  if (!product) return { ok: false, reason: "That product isn't on the menu." };
  if (!product.available) return { ok: false, reason: `${product.name} is sold out right now.` };
  const qty = Math.min(20, Math.max(1, Math.round(quantity)));
  return { ok: true, productId, name: product.name, quantity: qty };
}
