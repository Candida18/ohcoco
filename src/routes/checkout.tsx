import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Banknote, Smartphone } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { AppShell } from "@/components/app/AppShell";
import { TopBar } from "@/components/app/TopBar";
import { Button } from "@/components/ui/button";
import { formatPrice, getProduct } from "@/lib/catalog";
import { useStore, type OrderDetails } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — OH! COCO" },
      { name: "description", content: "Enter your delivery details and place your OH! COCO order." },
      { property: "og:title", content: "Checkout — OH! COCO" },
      { property: "og:description", content: "Enter your delivery details and place your OH! COCO order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutScreen,
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{8,15}$/, "Please enter a valid phone number"),
  address: z.string().trim().min(10, "Please enter your full delivery address").max(300),
  note: z.string().trim().max(200).optional(),
  payment: z.enum(["cod", "upi"]),
});

type FieldErrors = Partial<Record<keyof OrderDetails, string>>;

function CheckoutScreen() {
  const { cart, priceOf, isAvailable, subtotal, placeOrder, ready } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState<OrderDetails>({ name: "", phone: "", address: "", note: "", payment: "cod" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const lines = cart.filter((l) => getProduct(l.id) && isAvailable(l.id));

  if (ready && lines.length === 0) {
    return (
      <AppShell nav={false}>
        <TopBar title="Checkout" />
        <div className="px-8 pt-20 text-center">
          <h2 className="font-display text-2xl font-semibold">Nothing to check out yet</h2>
          <Button asChild variant="cocoa" size="xl" className="mt-8 text-xs">
            <Link to="/shop" search={{ q: undefined }}>Explore Flavours</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof OrderDetails;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    const order = placeOrder(parsed.data);
    if (order) navigate({ to: "/order/$id", params: { id: order.id } });
  };

  const field = (key: "name" | "phone" | "address" | "note") => ({
    value: form[key] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
    "aria-invalid": !!errors[key],
  });

  const inputCls =
    "w-full rounded-2xl border border-input bg-card px-4 py-3.5 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-ring/40 aria-[invalid=true]:border-destructive";

  return (
    <AppShell nav={false}>
      <TopBar title="Checkout" />
      <form onSubmit={submit} className="px-5 pb-40" noValidate>
        <section className="rounded-3xl bg-card p-4 shadow-card">
          <h2 className="font-display text-base font-semibold">Order summary</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {l.qty} × {getProduct(l.id)!.name}
                </span>
                <span className="font-semibold">{formatPrice(priceOf(l.id) * l.qty)}</span>
              </li>
            ))}
          </ul>
        </section>

        <h2 className="mt-7 font-display text-lg font-semibold">Delivery details</h2>
        <div className="mt-3 space-y-3">
          <Field label="Full name" error={errors.name}>
            <input {...field("name")} autoComplete="name" className={inputCls} placeholder="Your name" />
          </Field>
          <Field label="Phone number" error={errors.phone}>
            <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" className={inputCls} placeholder="+91 98765 43210" />
          </Field>
          <Field label="Delivery address" error={errors.address}>
            <textarea {...field("address")} rows={3} autoComplete="street-address" className={cn(inputCls, "resize-none")} placeholder="House no., street, area, city, PIN" />
          </Field>
          <Field label="Note for us (optional)" error={errors.note}>
            <input {...field("note")} className={inputCls} placeholder="e.g. Birthday surprise, ring the bell" />
          </Field>
        </div>

        <h2 className="mt-7 font-display text-lg font-semibold">Payment</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {(
            [
              { key: "cod", label: "Cash on delivery", icon: Banknote },
              { key: "upi", label: "UPI on delivery", icon: Smartphone },
            ] as const
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setForm((f) => ({ ...f, payment: key }))}
              aria-pressed={form.payment === key}
              className={cn(
                "press flex flex-col items-start gap-3 rounded-3xl border-2 p-4 text-left text-sm font-semibold transition-colors",
                form.payment === key ? "border-gold bg-card shadow-card" : "border-transparent bg-muted text-muted-foreground",
              )}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[440px] border-t border-border bg-background/95 px-5 pt-4 pb-safe backdrop-blur">
          <div className="mb-3 flex items-end justify-between">
            <span className="text-sm text-muted-foreground">Total to pay</span>
            <span className="text-2xl font-extrabold">{formatPrice(subtotal)}</span>
          </div>
          <Button type="submit" variant="cocoa" size="xl" className="w-full text-xs">
            Place order
          </Button>
        </div>
      </form>
    </AppShell>
  );
}

function Field({ label, error, children }: { label: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-destructive">{error}</span>}
    </label>
  );
}
