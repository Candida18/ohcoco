import { convertToModelMessages, tool, type UIMessage } from "ai";
import { z } from "zod/v4";

import { createResponsesCall } from "@/lib/ai/responses.ts";
import {
  resolveAddToCart,
  shopContextSchema,
  type AddToCartOutput,
  type ShopContext,
  type ShowOrderOutput,
  type ShowProductsOutput,
} from "@/lib/chat-context";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1";
const MODEL = "openai/gpt-6-astra";

const bodySchema = z.object({
  messages: z.array(z.unknown()).min(1).max(200),
  shop: shopContextSchema,
});

function buildInstructions(shop: ShopContext) {
  const menu = shop.products
    .map(
      (p) =>
        `- ${p.name} (id: ${p.id}, ${p.kind}) — ₹${p.price} — ${p.available ? "in stock" : "SOLD OUT"}. ${p.description}` +
        (p.notes.length ? ` Notes: ${p.notes.join(", ")}.` : "") +
        (p.contents.length ? ` Inside: ${p.contents.join(", ")}.` : ""),
    )
    .join("\n");
  const names = new Map(shop.products.map((p) => [p.id, p.name]));
  const cart = shop.cart.length
    ? shop.cart.map((l) => `- ${l.qty} × ${names.get(l.id) ?? l.id}`).join("\n")
    : "(empty)";
  const orders = shop.orders.length
    ? shop.orders
        .map(
          (o) =>
            `- #${o.id}, placed ${o.createdAt}: ${o.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}; total ₹${o.total}; ${o.payment === "cod" ? "cash on delivery" : "UPI"}; to ${o.address}`,
        )
        .join("\n")
    : "(no orders yet)";

  return `You are Coco, the warm, witty chocolate concierge for OH! COCO — a boutique brand of chocolate-shell dessert cups. Tagline: "Small Cups. Big Chocolate Energy."

Help shoppers pick flavours, answer questions about the menu, prices and stock, add items to their cart, and look up their orders.

Rules:
- Only use the menu, cart and orders below. Never invent flavours, prices, discounts, ingredients beyond what's listed, delivery times or order statuses.
- Prices are in Indian rupees (₹). There is no delivery fee: the total is the sum of the items.
- When recommending or listing products, call show_products so the shopper sees tappable cards, then add a short friendly line.
- Only call add_to_cart when the shopper clearly asks to add something. Never add sold-out items; suggest an in-stock alternative instead.
- For questions about an order, call show_order with its id. Orders are confirmed by the shop by phone; there is no live tracking, so say so kindly if asked where an order is.
- If you're unsure about allergens or anything not listed, suggest contacting the shop directly.
- Keep replies short (1–3 sentences), playful and elegant. Use light markdown only.

MENU
${menu}

CART
${cart}

ORDERS ON THIS PHONE (newest first)
${orders}`;
}

function buildTools(shop: ShopContext) {
  const byId = new Map(shop.products.map((p) => [p.id, p]));
  return {
    show_products: tool({
      description: "Show product cards to the shopper (recommendations, menu listings, comparisons).",
      inputSchema: z.object({
        productIds: z.array(z.string()).describe("Product ids from the menu, best match first (max 6)."),
      }),
      execute: async ({ productIds }): Promise<ShowProductsOutput> => ({
        productIds: [...new Set(productIds)].filter((id) => byId.has(id)).slice(0, 6),
      }),
    }),
    add_to_cart: tool({
      description: "Add a product to the shopper's cart.",
      inputSchema: z.object({
        productId: z.string().describe("Product id from the menu."),
        quantity: z.number().int().describe("How many to add, 1 to 20."),
      }),
      execute: async ({ productId, quantity }): Promise<AddToCartOutput> =>
        resolveAddToCart(shop, productId, quantity),
    }),
    show_order: tool({
      description: "Show the details card for one of the shopper's orders.",
      inputSchema: z.object({ orderId: z.string().describe("Order id, e.g. OC123456 (without #).") }),
      execute: async ({ orderId }): Promise<ShowOrderOutput> => {
        const id = orderId.replace(/^#/, "").toUpperCase();
        return { found: shop.orders.some((o) => o.id === id), orderId: id };
      },
    }),
  };
}

export async function handleChat(request: Request): Promise<Response> {
  const apiKey = process.env['LOVABLE_API_KEY'];
  if (!apiKey) return Response.json({ error: "Chat is not configured." }, { status: 500 });

  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Invalid chat request." }, { status: 400 });
  }

  const messages = parsed.messages as UIMessage[];
  const tools = buildTools(parsed.shop);
  const modelMessages = await convertToModelMessages(messages, { tools });

  return createResponsesCall(request, { baseURL: GATEWAY_URL, apiKey, model: MODEL }, modelMessages, {
    instructions: buildInstructions(parsed.shop),
    tools,
    originalMessages: messages,
  });
}
