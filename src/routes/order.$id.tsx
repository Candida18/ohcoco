import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/order/$id")({
  head: () => ({
    meta: [
      { title: "Order placed — OH! COCO" },
      { name: "description", content: "Your OH! COCO order is confirmed." },
      { property: "og:title", content: "Order placed — OH! COCO" },
      { property: "og:description", content: "Your OH! COCO order is confirmed." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderScreen,
});

function OrderScreen() {
  const { id } = Route.useParams();
  const { orders, ready } = useStore();
  const order = orders.find((o) => o.id === id);

  return (
    <AppShell nav={false} className="bg-gradient-chocolate">
      <div className="flex min-h-dvh flex-col px-6 pb-10 pt-16 text-cream">
        <div className="relative mx-auto grid place-items-center">
          <span className="animate-gold-ring absolute size-24 rounded-full border border-gold/60" />
          <div className="animate-fade-up grid size-24 place-items-center rounded-full bg-gradient-gold text-chocolate shadow-float">
            <Check className="size-10" strokeWidth={2.5} />
          </div>
        </div>
        <h1 className="animate-fade-up mt-8 text-center font-display text-3xl font-bold">Order placed!</h1>
        <p className="animate-fade-up mt-2 text-center text-sm text-cream/70">
          Your little cups of happiness are on their way.
        </p>

        {ready && order ? (
          <div className="animate-fade-up mt-8 rounded-3xl bg-cream/8 p-5 ring-1 ring-cream/15">
            <div className="flex justify-between text-xs uppercase tracking-[0.2em] text-gold">
              <span>Order</span>
              <span>#{order.id}</span>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {order.lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-3">
                  <span className="text-cream/80">
                    {l.qty} × {l.name}
                  </span>
                  <span>{formatPrice(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between border-t border-cream/15 pt-4">
              <span className="font-display text-lg">Total</span>
              <span className="text-2xl font-extrabold text-gold">{formatPrice(order.total)}</span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-cream/60">
              Delivering to {order.details.name}, {order.details.address}. Paying by{" "}
              {order.details.payment === "cod" ? "cash" : "UPI"} on delivery.
            </p>
          </div>
        ) : ready ? (
          <p className="mt-8 text-center text-sm text-cream/70">We couldn't find this order on this phone.</p>
        ) : null}

        <div className="mt-auto flex flex-col gap-3 pt-10">
          <Button asChild variant="gold" size="xl" className="w-full text-xs">
            <Link to="/home">Back to home</Link>
          </Button>
          <Button asChild variant="ghost" className="h-12 text-cream hover:bg-cream/10 hover:text-cream">
            <Link to="/profile">View my orders</Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
