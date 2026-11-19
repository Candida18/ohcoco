import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Availability } from "@/components/app/Availability";
import { formatPrice, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function useAddToCart() {
  const { add } = useStore();
  return (product: Product, qty = 1) => {
    if (add(product.id, qty)) {
      toast.success(`${product.name} added to your cart`, { duration: 1800 });
    } else {
      toast.error(`${product.name} is sold out right now`);
    }
  };
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { priceOf, isAvailable } = useStore();
  const addToCart = useAddToCart();
  const available = isAvailable(product.id);

  return (
    <article
      className="animate-fade-up flex flex-col overflow-hidden rounded-3xl bg-card shadow-card"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <Link to="/product/$id" params={{ id: product.id }} className="press relative block">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={900}
          height={900}
          className={cn("aspect-square w-full object-cover", !available && "grayscale-[60%]")}
        />
        <Availability available={available} className="absolute left-2.5 top-2.5 bg-card/90 backdrop-blur" />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <Link to="/product/$id" params={{ id: product.id }}>
          <h3 className="font-display text-base font-semibold leading-tight">{product.name}</h3>
        </Link>
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{product.description}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-extrabold">{formatPrice(priceOf(product.id))}</span>
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={!available}
            aria-label={`Add ${product.name} to cart`}
            className="press inline-flex h-9 items-center gap-1 rounded-full bg-primary px-3.5 text-xs font-bold text-primary-foreground shadow-card disabled:bg-muted disabled:text-muted-foreground"
          >
            <Plus className="size-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
