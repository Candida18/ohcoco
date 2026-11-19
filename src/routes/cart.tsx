import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, Trash2 } from "lucide-react";

import { AppShell } from "@/components/app/AppShell";
import { QtyStepper } from "@/components/app/QtyStepper";
import { TopBar } from "@/components/app/TopBar";
import { Button } from "@/components/ui/button";
import { formatPrice, getProduct } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — OH! COCO" },
      { name: "description", content: "Review your OH! COCO dessert cups before checkout." },
      { property: "og:title", content: "Your Cart — OH! COCO" },
      { property: "og:description", content: "Review your OH! COCO dessert cups before checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartScreen,
});

function CartScreen() {
  const { cart, priceOf, isAvailable, setQty, subtotal, count, ready } = useStore();
  const lines = cart.filter((l) => getProduct(l.id));
  const hasUnavailable = lines.some((l) => !isAvailable(l.id));

  return (
    <AppShell>
      <TopBar title="Your Cart" />
      {ready && lines.length === 0 ? (
        <div className="flex flex-col items-center px-8 pt-20 text-center">
          <div className="animate-float grid size-24 place-items-center rounded-full bg-card text-caramel shadow-card">
            <ShoppingBag className="size-10" strokeWidth={1.5} />
          </div>
          <h2 className="mt-6 font-display text-2xl font-semibold">Your cart is craving chocolate</h2>
          <p className="mt-2 text-sm text-muted-foreground">Add a cup or two and come back here.</p>
          <Button asChild variant="cocoa" size="xl" className="mt-8 text-xs">
            <Link to="/shop" search={{ q: undefined }}>Explore Flavours</Link>
          </Button>
        </div>
      ) : (
        <div className="px-5 pb-10">
          <ul className="flex flex-col gap-3">
            {lines.map((line) => {
              const p = getProduct(line.id)!;
              const available = isAvailable(p.id);
              return (
                <li key={line.id} className="animate-fade-up flex gap-3.5 rounded-3xl bg-card p-3 shadow-card">
                  <Link to="/product/$id" params={{ id: p.id }} className="shrink-0">
                    <img src={p.image} alt={p.name} width={900} height={900} loading="lazy" className="size-22 rounded-2xl object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-semibold leading-tight">{p.name}</h3>
                      <button
                        type="button"
                        aria-label={`Remove ${p.name}`}
                        onClick={() => setQty(p.id, 0)}
                        className="press -mr-1 -mt-1 grid size-8 place-items-center rounded-full text-muted-foreground"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    {available ? (
                      <p className="text-xs text-muted-foreground">{formatPrice(priceOf(p.id))} each</p>
                    ) : (
                      <p className="text-xs font-semibold text-destructive">Sold out — please remove</p>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QtyStepper size="sm" value={line.qty} onChange={(v) => setQty(p.id, v)} />
                      <span className="font-extrabold">{formatPrice(priceOf(p.id) * line.qty)}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 rounded-3xl bg-gradient-chocolate p-5 text-cream shadow-float">
            <div className="flex justify-between text-sm text-cream/75">
              <span>Items</span>
              <span>{count}</span>
            </div>
            <div className="mt-3 flex items-end justify-between border-t border-cream/15 pt-3">
              <span className="font-display text-lg">Total</span>
              <span className="text-2xl font-extrabold text-gold">{formatPrice(subtotal)}</span>
            </div>
            {hasUnavailable ? (
              <p className="mt-4 rounded-2xl bg-cream/10 p-3 text-xs text-cream/85">
                Remove sold-out items to continue to checkout.
              </p>
            ) : (
              <Button asChild variant="gold" size="xl" className="mt-5 w-full text-xs">
                <Link to="/checkout">Checkout</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
