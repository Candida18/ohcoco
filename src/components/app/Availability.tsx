import { cn } from "@/lib/utils";

export function Availability({ available, className }: { available: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider",
        available ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", available ? "bg-success" : "bg-destructive")} />
      {available ? "In stock" : "Sold out"}
    </span>
  );
}
