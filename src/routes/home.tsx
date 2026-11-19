import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, Sparkles, Star } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { BrandMark } from "@/components/app/BrandMark";
import { CartButton } from "@/components/app/CartButton";
import { useAddToCart } from "@/components/app/ProductCard";
import { Button } from "@/components/ui/button";
import { COMBOS, FLAVOURS, HERO_IMAGE, formatPrice, getProduct, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Home — OH! COCO" },
      { name: "description", content: "Your happiness comes in little cups. Explore OH! COCO flavours, bestsellers and combos." },
      { property: "og:title", content: "Home — OH! COCO" },
      { property: "og:description", content: "Your happiness comes in little cups. Explore flavours, bestsellers and combos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeScreen,
});

function useSavings(combo: Product) {
  const { priceOf } = useStore();
  const separate = (combo.includes ?? []).reduce((s, i) => s + priceOf(i.id) * i.qty, 0);
  return Math.max(0, separate - priceOf(combo.id));
}

function HomeScreen() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const bestsellers = FLAVOURS.filter((f) => f.bestseller);
  const signature = getProduct("signature-four")!;
  const savings = useSavings(signature);

  return (
    <AppShell>
      <header className="flex items-center justify-between px-5 pt-6">
        <BrandMark framed />
        <CartButton />
      </header>

      <section className="animate-fade-up px-5 pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">Good to see you</p>
        <h1 className="mt-1 font-display text-[1.7rem] font-semibold">Hello, Chocolate Lover!</h1>
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/shop", search: { q: query.trim() || undefined } });
          }}
        >
          <label className="flex h-13 items-center gap-3 rounded-full bg-card px-5 shadow-card focus-within:ring-2 focus-within:ring-ring">
            <Search className="size-5 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What are you craving today?"
              className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              aria-label="Search flavours"
              enterKeyHint="search"
            />
          </label>
        </form>
      </section>

      {/* Hero */}
      <section className="px-5 pt-6">
        <div className="animate-fade-up relative overflow-hidden rounded-[2rem] shadow-float" style={{ animationDelay: "80ms" }}>
          <img
            src={HERO_IMAGE}
            alt="OH! COCO dessert cups"
            width={1024}
            height={1280}
            className="h-[22rem] w-full object-cover"
          />
          <div className="absolute inset-0 bg-photo-fade" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <h2 className="font-display text-[1.75rem] font-bold leading-[1.1] text-cream">
              YOUR HAPPINESS COMES IN <span className="text-gold-shine">LITTLE CUPS.</span>
            </h2>
            <Button asChild variant="gold" className="mt-5 h-12 px-6 text-xs">
              <Link to="/shop" search={{ q: undefined }}>
                Explore Flavours <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Promo banner */}
      <section className="px-5 pt-5">
        <Link
          to="/product/$id"
          params={{ id: signature.id }}
          className="press flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-gold p-4 shadow-card"
        >
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-chocolate text-gold">
            <Sparkles className="size-5" />
          </div>
          <div className="flex-1">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-cocoa">Can't pick one?</p>
            <p className="font-display text-base font-semibold leading-snug text-chocolate">
              Try all four in The Signature Four
              {savings > 0 && <> — save {formatPrice(savings)}</>}
            </p>
          </div>
          <ArrowRight className="size-5 text-chocolate" />
        </Link>
      </section>

      {/* Featured flavours */}
      <section className="pt-8">
        <SectionHeader title="Featured Flavours" />
        <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
          {FLAVOURS.map((f, i) => (
            <FeaturedTile key={f.id} product={f} index={i} />
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="pt-8">
        <SectionHeader title="Bestsellers" />
        <div className="flex flex-col gap-3 px-5">
          {bestsellers.map((p, i) => (
            <BestsellerRow key={p.id} product={p} rank={i + 1} />
          ))}
        </div>
      </section>

      {/* Combos */}
      <section className="pt-8">
        <SectionHeader title="Special Combo Offers" />
        <div className="flex flex-col gap-4 px-5">
          {COMBOS.map((c) => (
            <ComboCard key={c.id} combo={c} />
          ))}
        </div>
      </section>

      <p className="px-5 pb-4 pt-10 text-center font-display text-sm italic text-muted-foreground">
        Small Cups. Big Chocolate Energy.
      </p>
    </AppShell>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-4 flex items-end justify-between px-5">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <Link to="/shop" search={{ q: undefined }} className="text-xs font-bold uppercase tracking-wider text-caramel">
        See all
      </Link>
    </div>
  );
}

function FeaturedTile({ product, index }: { product: Product; index: number }) {
  const { priceOf } = useStore();
  return (
    <Link
      to="/product/$id"
      params={{ id: product.id }}
      className="press animate-fade-up w-40 shrink-0 snap-start"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="overflow-hidden rounded-3xl bg-card shadow-card">
        <img src={product.image} alt={product.name} loading="lazy" width={900} height={900} className="aspect-[4/5] w-full object-cover" />
      </div>
      <h3 className="mt-2.5 font-display text-[0.95rem] font-semibold leading-tight">{product.name}</h3>
      <p className="text-sm font-bold text-caramel">{formatPrice(priceOf(product.id))}</p>
    </Link>
  );
}

function BestsellerRow({ product, rank }: { product: Product; rank: number }) {
  const { priceOf, isAvailable } = useStore();
  const addToCart = useAddToCart();
  const available = isAvailable(product.id);
  return (
    <div className="flex items-center gap-4 rounded-3xl bg-card p-3 shadow-card">
      <Link to="/product/$id" params={{ id: product.id }} className="relative shrink-0">
        <img src={product.image} alt={product.name} loading="lazy" width={900} height={900} className="size-20 rounded-2xl object-cover" />
        <span className="absolute -left-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-chocolate text-[0.65rem] font-bold text-gold">
          #{rank}
        </span>
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1 text-[0.65rem] font-bold uppercase tracking-wider text-caramel">
          <Star className="size-3 fill-current" /> Bestseller
        </div>
        <Link to="/product/$id" params={{ id: product.id }}>
          <h3 className="font-display text-base font-semibold leading-tight">{product.name}</h3>
        </Link>
        <p className="mt-0.5 text-sm font-bold">{formatPrice(priceOf(product.id))}</p>
      </div>
      <Button
        variant="cocoa"
        size="sm"
        className="h-9 px-4 text-[0.65rem]"
        disabled={!available}
        onClick={() => addToCart(product)}
      >
        {available ? "Add" : "Sold out"}
      </Button>
    </div>
  );
}

function ComboCard({ combo }: { combo: Product }) {
  const { priceOf, isAvailable } = useStore();
  const addToCart = useAddToCart();
  const savings = useSavings(combo);
  const available = isAvailable(combo.id);
  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-gradient-chocolate text-cream shadow-float">
      <Link to="/product/$id" params={{ id: combo.id }} className="relative block">
        <img src={combo.image} alt={combo.name} loading="lazy" width={1280} height={832} className="h-40 w-full object-cover" />
        {savings > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-accent-foreground">
            Save {formatPrice(savings)}
          </span>
        )}
      </Link>
      <div className="flex items-end justify-between gap-3 p-5">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold">{combo.name}</h3>
          <p className="mt-1 text-xs leading-relaxed text-cream/70">{combo.description}</p>
          <p className="mt-2 text-lg font-extrabold text-gold">{formatPrice(priceOf(combo.id))}</p>
        </div>
        <Button
          variant="gold"
          size="sm"
          className="h-10 shrink-0 px-5 text-[0.65rem]"
          disabled={!available}
          onClick={() => addToCart(combo)}
        >
          {available ? "Add" : "Sold out"}
        </Button>
      </div>
    </div>
  );
}
