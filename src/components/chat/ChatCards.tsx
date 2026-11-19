import { Link } from "@tanstack/react-router";
import { Check, Plus, ReceiptText, ShoppingBag } from "lucide-react";

import { useAddToCart } from "@/components/app/ProductCard";
import { formatPrice, getProduct } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { AddToCartOutput } from "@/lib/chat-context";

/** Horizontally scrolling product cards the assistant shows when recommending. */
export function ChatProductCards({ productIds }: { productIds: string[] }) {
  const { priceOf, isAvailable } = useStore();
  const addToCart = useAddToCart();
  const products = productIds.map(getProduct).filter((p) => p !== undefined);
  if (products.length === 0) return null;
  return (
    <div className="no-scrollbar flex w-full snap-x gap-3 overflow-x-auto pb-1">
      {products.map((p) => {
        const available = isAvailable(p.id);
        return (
          <article
            key={p.id}
            className="flex w-40 shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-card shadow-card"
          >
            <Link to="/product/$id" params={{ id: p.id }} className="press block">
              <img
                src={p.image}
                alt={p.name}
                loading="lazy"
                className={cn("aspect-[4/3] w-full object-cover", !available && "grayscale-[60%]")}
              />
            </Link>
            <div className="flex flex-1 flex-col gap-1 p-3">
              <h4 className="font-display text-sm font-semibold leading-tight">{p.name}</h4>
              <div className="mt-auto flex items-center justify-between pt-1">
                <span className="text-sm font-extrabold">
                  {available ? formatPrice(priceOf(p.id)) : <span className="text-xs text-muted-foreground">Sold out</span>}
                </span>
                <button
                  type="button"
                  onClick={() => addToCart(p)}
                  disabled={!available}
                  aria-label={`Add ${p.name} to cart`}
                  className="press grid size-8 place-items-center rounded-full bg-primary text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function ChatCartResult({ output }: { output: AddToCartOutput }) {
  if (!output.ok) {
    return (
      <p className="rounded-2xl border border-border bg-muted px-4 py-3 text-xs text-muted-foreground">
        {output.reason}
      </p>
    );
  }
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-card">
      <span className="grid size-8 place-items-center rounded-full bg-gradient-gold text-accent-foreground">
        <Check className="size-4" />
      </span>
      <p className="flex-1 text-sm">
        Added <strong>{output.quantity} × {output.name}</strong>
      </p>
      <Link to="/cart" className="press inline-flex items-center gap-1 text-xs font-bold text-primary underline-offset-2 hover:underline">
        <ShoppingBag className="size-3.5" />
        Cart
      </Link>
    </div>
  );
}

export function ChatOrderCard({ orderId }: { orderId: string }) {
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId);
  if (!order) {
    return (
      <p className="rounded-2xl border border-border bg-muted px-4 py-3 text-xs text-muted-foreground">
        I couldn't find order #{orderId} on this phone.
      </p>
    );
  }
  return (
    <Link
      to="/order/$id"
      params={{ id: order.id }}
      className="press block rounded-2xl bg-gradient-chocolate p-4 text-primary-foreground shadow-card"
    >
      <div className="flex items-center justify-between text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">
        <span className="inline-flex items-center gap-1.5">
          <ReceiptText className="size-3.5" /> Order #{order.id}
        </span>
        <span>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
      </div>
      <ul className="mt-2 space-y-0.5 text-sm text-primary-foreground/85">
        {order.lines.map((l) => (
          <li key={l.id}>
            {l.qty} × {l.name}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-primary-foreground/15 pt-2">
        <span className="font-display">Total</span>
        <span className="text-lg font-extrabold text-gold">{formatPrice(order.total)}</span>
      </div>
    </Link>
  );
}
