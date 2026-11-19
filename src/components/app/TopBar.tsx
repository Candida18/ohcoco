import { useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

export function BackButton({ fallback = "/home" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Go back"
      onClick={() => {
        if (window.history.length > 1) router.history.back();
        else router.navigate({ to: fallback });
      }}
      className="press grid size-11 place-items-center rounded-full bg-card text-foreground shadow-card"
    >
      <ChevronLeft className="size-5" />
    </button>
  );
}

export function TopBar({ title, right, back = true }: { title: string; right?: ReactNode; back?: boolean }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-background/90 px-5 pb-3 pt-5 backdrop-blur">
      <div className="size-11">{back && <BackButton />}</div>
      <h1 className="font-display text-xl font-semibold">{title}</h1>
      <div className="flex size-11 justify-end">{right}</div>
    </header>
  );
}
