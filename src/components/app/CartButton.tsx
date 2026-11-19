import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";

import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CartButton({ tone = "light" }: { tone?: "light" | "glass" }) {
  const { count } = useStore();
  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
      className={cn(
        "press relative grid size-11 place-items-center rounded-full",
        tone === "light"
          ? "bg-card text-foreground shadow-card"
          : "bg-background/85 text-foreground backdrop-blur",
      )}
    >
      <ShoppingBag className="size-5" strokeWidth={1.8} />
      {count > 0 && (
        <span
          key={count}
          className="animate-pop absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-bold text-primary-foreground ring-2 ring-background"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
