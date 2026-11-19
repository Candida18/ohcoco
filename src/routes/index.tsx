import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { BrandMark } from "@/components/app/BrandMark";
import { Button } from "@/components/ui/button";
import { HERO_IMAGE } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OH! COCO — Your little world of chocolate" },
      {
        name: "description",
        content: "Discover delicious chocolate-shell dessert cups crafted for your sweetest cravings.",
      },
      { property: "og:title", content: "OH! COCO — Your little world of chocolate" },
      {
        property: "og:description",
        content: "Discover delicious chocolate-shell dessert cups crafted for your sweetest cravings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const [phase, setPhase] = useState<"splash" | "onboarding">("splash");
  const { ready, onboarded, completeOnboarding } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => {
      if (onboarded) navigate({ to: "/home" });
      else setPhase("onboarding");
    }, 2300);
    return () => window.clearTimeout(t);
  }, [ready, onboarded, navigate]);

  if (phase === "splash") {
    return (
      <AppShell nav={false} className="bg-gradient-chocolate">
        <button
          type="button"
          onClick={() => setPhase("onboarding")}
          className="flex min-h-dvh w-full flex-col items-center justify-center gap-10"
          aria-label="Skip intro"
        >
          <div className="relative grid place-items-center">
            <span className="animate-gold-ring absolute size-64 rounded-full border border-gold/60" />
            <span
              className="animate-gold-ring absolute size-64 rounded-full border border-gold/40"
              style={{ animationDelay: "0.8s" }}
            />
            <div className="animate-fade-up grid size-64 place-items-center rounded-full border border-gold/25 bg-chocolate/40">
              <BrandMark variant="lockup" className="w-44" />
            </div>
          </div>
          <p
            className="animate-fade-up text-[0.7rem] font-semibold uppercase tracking-[0.4em] text-gold/80"
            style={{ animationDelay: "0.4s" }}
          >
            Small Cups. Big Chocolate Energy.
          </p>
        </button>
      </AppShell>
    );
  }

  return (
    <AppShell nav={false} className="bg-chocolate">
      <div className="relative flex min-h-dvh flex-col">
        <img
          src={HERO_IMAGE}
          alt="Chocolate-shell dessert cups"
          width={1024}
          height={1280}
          className="absolute inset-x-0 top-0 h-[72%] w-full object-cover"
        />
        <div className="absolute inset-x-0 top-0 h-[72%] bg-photo-fade-full" />
        <div className="relative flex justify-center pt-8">
          <div className="rounded-3xl bg-chocolate/75 px-5 py-3 backdrop-blur">
            <BrandMark className="h-10 w-auto" />
          </div>
        </div>
        <div className="relative mt-auto px-7 pb-10 pt-8">
          <div className="animate-fade-up mb-4 h-px w-14 bg-gold" />
          <h1
            className="animate-fade-up font-display text-[2.1rem] font-bold leading-[1.1] text-cream"
            style={{ animationDelay: "80ms" }}
          >
            WELCOME TO YOUR LITTLE WORLD OF <span className="text-gold-shine">CHOCOLATE.</span>
          </h1>
          <p
            className="animate-fade-up mt-4 text-sm leading-relaxed text-cream/75"
            style={{ animationDelay: "160ms" }}
          >
            Discover delicious chocolate-shell dessert cups crafted for your sweetest cravings.
          </p>
          <Button
            variant="gold"
            size="xl"
            className="animate-fade-up mt-8 w-full"
            style={{ animationDelay: "240ms" }}
            onClick={() => {
              completeOnboarding();
              navigate({ to: "/home" });
            }}
          >
            Get Started
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
