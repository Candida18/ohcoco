import { Link } from "@tanstack/react-router";
import { Home, MessageCircleHeart, ShoppingBag, Store, User } from "lucide-react";

import { useStore } from "@/lib/store";

const items = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/shop", label: "Shop", icon: Store },
  { to: "/chat", label: "Ask", icon: MessageCircleHeart },
  { to: "/cart", label: "Cart", icon: ShoppingBag },
  { to: "/profile", label: "Me", icon: User },
] as const;

export function BottomNav() {
  const { count } = useStore();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[440px] px-4 pb-safe"
    >
      <div className="flex items-center justify-around rounded-3xl bg-primary px-2 py-2 shadow-float">
        {items.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="press group relative flex min-w-14 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[0.68rem] font-semibold tracking-wide text-primary-foreground/60 transition-colors"
            activeProps={{ className: "text-gold" }}
            activeOptions={{ exact: false, includeSearch: false }}
          >
            <span className="relative">
              <Icon className="size-5" strokeWidth={1.8} />
              {to === "/cart" && count > 0 && (
                <span
                  key={count}
                  className="animate-pop absolute -right-2.5 -top-2 grid size-4.5 min-w-4.5 place-items-center rounded-full bg-gold px-1 text-[0.6rem] font-bold text-accent-foreground"
                >
                  {count}
                </span>
              )}
            </span>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
