import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export function QtyStepper({
  value,
  onChange,
  min = 0,
  max = 20,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
}) {
  const btn = size === "sm" ? "size-8" : "size-10";
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-muted p-1">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={cn("press grid place-items-center rounded-full bg-card text-foreground shadow-card disabled:opacity-40", btn)}
      >
        <Minus className="size-4" />
      </button>
      <span className={cn("min-w-8 text-center font-bold tabular-nums", size === "sm" ? "text-sm" : "text-base")}>
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={cn("press grid place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40", btn)}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
