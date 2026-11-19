import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Availability } from "@/components/app/Availability";
import { CartButton } from "@/components/app/CartButton";
import { useAddToCart } from "@/components/app/ProductCard";
import { QtyStepper } from "@/components/app/QtyStepper";
import { BackButton } from "@/components/app/TopBar";
import { Button } from "@/components/ui/button";
import { FLAVOURS, formatPrice, getProduct } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    if (!product) throw notFound();
    return { id: product.id };
  },
  head: ({ params }) => {
    const p = getProduct(params.id);
    if (!p) return { meta: [{ title: "Not found — OH! COCO" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `${p.name} — OH! COCO` },
        { name: "description", content: p.description },
        { property: "og:title", content: `${p.name} — OH! COCO` },
        { property: "og:description", content: p.description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <AppShell>
      <div className="px-8 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">This cup has melted away</h1>
        <Button asChild variant="cocoa" className="mt-6 h-12 px-6 text-xs">
          <Link to="/shop" search={{ q: undefined }}>Back to the shop</Link>
        </Button>
      </div>
    </AppShell>
  ),
  component: ProductScreen,
});

function ProductScreen() {
  const { id } = Route.useLoaderData();
  const product = getProduct(id)!;
  const { priceOf, isAvailable } = useStore();
  const addToCart = useAddToCart();
  const [qty, setQty] = useState(1);
  const available = isAvailable(product.id);
  const price = priceOf(product.id);
  const related = FLAVOURS.filter((f) => f.id !== product.id).slice(0, 3);

  return (
    <AppShell nav={false}>
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <BackButton fallback="/shop" />
        <CartButton />
      </div>
      <div className="px-5">
        <img
          key={product.id}
          src={product.photo ?? product.image}
          alt={product.name}
          width={1536}
          height={1024}
          className="animate-fade-up aspect-[3/2] w-full rounded-[1.75rem] object-cover shadow-float"
        />
      </div>

      <div className="relative bg-background px-6 pb-36 pt-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.25em] text-caramel">
              {product.kind === "combo" ? "Combo offer" : "Signature flavour"}
            </p>
            <h1 className="mt-1 font-display text-[1.9rem] font-bold leading-tight">{product.name}</h1>
          </div>
          <Availability available={available} className="mt-1 shrink-0" />
        </div>
        <p className="mt-2 text-2xl font-extrabold">{formatPrice(price)}</p>

        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{product.story}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {product.notes.map((n) => (
            <span key={n} className="rounded-full border border-gold/60 bg-card px-3 py-1.5 text-xs font-semibold text-cocoa">
              {n}
            </span>
          ))}
        </div>

        {product.contents && (
          <div className="mt-6 rounded-3xl bg-card p-5 shadow-card">
            <h2 className="font-display text-base font-semibold">What's inside</h2>
            <ul className="mt-3 space-y-2">
              {product.contents.map((c) => (
                <li key={c} className="flex items-center gap-2.5 text-sm">
                  <span className="grid size-5 place-items-center rounded-full bg-gold/30 text-cocoa">
                    <Check className="size-3" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        )}

        <h2 className="mt-8 font-display text-lg font-semibold">You may also love</h2>
        <div className="no-scrollbar -mx-6 mt-3 flex gap-3 overflow-x-auto px-6">
          {related.map((r) => (
            <Link key={r.id} to="/product/$id" params={{ id: r.id }} className="press w-28 shrink-0">
              <img src={r.image} alt={r.name} loading="lazy" width={900} height={900} className="aspect-square w-full rounded-2xl object-cover shadow-card" />
              <p className="mt-2 font-display text-sm font-semibold leading-tight">{r.name}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[440px] border-t border-border bg-background/95 px-5 pt-4 pb-safe backdrop-blur">
        <div className="flex items-center gap-3">
          <QtyStepper value={qty} onChange={setQty} min={1} />
          <Button
            variant="cocoa"
            size="xl"
            className="flex-1 px-4 text-xs"
            disabled={!available}
            onClick={() => addToCart(product, qty)}
          >
            {available ? `Add to cart · ${formatPrice(price * qty)}` : "Sold out"}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
