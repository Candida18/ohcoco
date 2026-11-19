import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { CartButton } from "@/components/app/CartButton";
import { ProductCard } from "@/components/app/ProductCard";
import { PRODUCTS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type ShopSearch = { q?: string | undefined };

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => ({
    q: typeof search["q"] === "string" && search["q"] ? search["q"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Flavour Collection — OH! COCO" },
      { name: "description", content: "Oreo Crunch, Brownie Overload, Snick Treat, Nutty Affair and combo boxes." },
      { property: "og:title", content: "Flavour Collection — OH! COCO" },
      { property: "og:description", content: "Shop all four signature chocolate-shell dessert cups and combo boxes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopScreen,
});

const filters = [
  { key: "all", label: "All" },
  { key: "flavour", label: "Flavours" },
  { key: "combo", label: "Combos" },
] as const;

function ShopScreen() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const query = q ?? "";

  const needle = query.trim().toLowerCase();
  const results = PRODUCTS.filter(
    (p) =>
      (filter === "all" || p.kind === filter) &&
      (!needle ||
        p.name.toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle) ||
        p.notes.some((n) => n.toLowerCase().includes(needle))),
  );

  return (
    <AppShell>
      <header className="sticky top-0 z-30 bg-background/92 px-5 pb-3 pt-6 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">The shop</p>
            <h1 className="font-display text-[1.7rem] font-semibold">Flavour Collection</h1>
          </div>
          <CartButton />
        </div>
        <label className="mt-4 flex h-12 items-center gap-3 rounded-full bg-card px-5 shadow-card focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-5 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => navigate({ search: { q: e.target.value || undefined }, replace: true })}
            placeholder="What are you craving today?"
            className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search flavours"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => navigate({ search: { q: undefined }, replace: true })}>
              <X className="size-4 text-muted-foreground" />
            </button>
          )}
        </label>
        <div className="mt-3 flex gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "press rounded-full px-4 py-2 text-xs font-bold tracking-wide transition-colors",
                filter === f.key ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground shadow-card",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      {results.length === 0 ? (
        <div className="px-8 py-20 text-center">
          <p className="font-display text-xl font-semibold">No cups match "{query}"</p>
          <p className="mt-2 text-sm text-muted-foreground">Try "caramel", "nutty" or "brownie".</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 px-5 pt-2">
          {results.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
