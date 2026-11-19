import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Package, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app/AppShell";
import { BrandMark } from "@/components/app/BrandMark";
import { Switch } from "@/components/ui/switch";
import { PRODUCTS, formatPrice, type Product } from "@/lib/catalog";
import { parsePriceInput } from "@/lib/cart";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Account — OH! COCO" },
      { name: "description", content: "Your OH! COCO orders, plus menu prices and stock." },
      { property: "og:title", content: "My Account — OH! COCO" },
      { property: "og:description", content: "Your OH! COCO orders, plus menu prices and stock." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfileScreen,
});

function ProfileScreen() {
  const { orders, resetMenu } = useStore();

  return (
    <AppShell>
      <header className="bg-gradient-chocolate px-5 pb-10 pt-8 text-cream">
        <BrandMark className="h-11 w-auto" />
        <h1 className="mt-6 font-display text-[1.7rem] font-semibold">Hello, Chocolate Lover!</h1>
        <p className="mt-1 text-sm text-cream/70">
          {orders.length === 0 ? "No orders yet — your first cup is waiting." : `${orders.length} order${orders.length === 1 ? "" : "s"} so far`}
        </p>
      </header>

      <section className="-mt-5 px-5">
        <div className="rounded-3xl bg-card p-5 shadow-card">
          <h2 className="font-display text-lg font-semibold">My orders</h2>
          {orders.length === 0 ? (
            <Link to="/shop" search={{ q: undefined }} className="mt-3 flex items-center justify-between text-sm font-semibold text-caramel">
              Start shopping <ChevronRight className="size-4" />
            </Link>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id}>
                  <Link to="/order/$id" params={{ id: o.id }} className="flex items-center gap-3 py-3">
                    <span className="grid size-10 place-items-center rounded-2xl bg-muted text-cocoa">
                      <Package className="size-4" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold">#{o.id}</span>
                      <span className="block text-xs text-muted-foreground">
                        {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} ·{" "}
                        {o.lines.reduce((n, l) => n + l.qty, 0)} items
                      </span>
                    </span>
                    <span className="text-sm font-bold">{formatPrice(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="px-5 pt-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">For the shop owner</p>
            <h2 className="font-display text-xl font-semibold">Menu, prices & stock</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              resetMenu();
              toast.success("Menu reset to the original prices");
            }}
            className="press inline-flex items-center gap-1 text-xs font-bold text-muted-foreground"
          >
            <RotateCcw className="size-3.5" /> Reset
          </button>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {PRODUCTS.map((p) => (
            <MenuRow key={p.id} product={p} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}

function MenuRow({ product }: { product: Product }) {
  const { priceOf, isAvailable, setPrice, setAvailable } = useStore();
  const current = priceOf(product.id);
  const [draft, setDraft] = useState(String(current));
  const invalid = parsePriceInput(draft) === null;

  useEffect(() => setDraft(String(current)), [current]);

  const commit = () => {
    const value = parsePriceInput(draft);
    if (value === null) {
      setDraft(String(current));
      toast.error("Enter a whole rupee amount, like 149");
      return;
    }
    if (value !== current) {
      setPrice(product.id, value);
      toast.success(`${product.name} is now ${formatPrice(value)}`);
    }
  };

  return (
    <div className="flex items-center gap-3 rounded-3xl bg-card p-3 shadow-card">
      <img src={product.image} alt="" width={900} height={900} loading="lazy" className="size-14 shrink-0 rounded-2xl object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-semibold">{product.name}</p>
        <label className="mt-1.5 flex w-28 items-center gap-1 rounded-xl border border-input bg-background px-2.5 py-1.5 focus-within:border-gold aria-[invalid=true]:border-destructive" aria-invalid={invalid}>
          <span className="text-sm font-bold text-muted-foreground">₹</span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            inputMode="numeric"
            aria-label={`Price for ${product.name}`}
            className="w-full bg-transparent text-sm font-bold outline-none"
          />
        </label>
      </div>
      <label className="flex flex-col items-center gap-1.5">
        <Switch
          checked={isAvailable(product.id)}
          onCheckedChange={(v) => setAvailable(product.id, v)}
          aria-label={`${product.name} in stock`}
        />
        <span className="text-[0.6rem] font-bold uppercase tracking-wider text-muted-foreground">
          {isAvailable(product.id) ? "In stock" : "Sold out"}
        </span>
      </label>
    </div>
  );
}
