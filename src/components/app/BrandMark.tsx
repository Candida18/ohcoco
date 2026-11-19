import lockup from "@/assets/oh-coco-logo-lockup.png.asset.json";
import mark from "@/assets/oh-coco-logo.png.asset.json";
import { cn } from "@/lib/utils";

/**
 * Official Oh! Coco logo in its original cream colour. Place it on chocolate surfaces;
 * on cream screens use `framed` to sit it on a chocolate tile.
 */
export function BrandMark({
  variant = "mark",
  framed = false,
  className,
}: {
  variant?: "mark" | "lockup";
  framed?: boolean;
  className?: string;
}) {
  const img = (
    <img
      src={variant === "lockup" ? lockup.url : mark.url}
      alt="Oh! Coco"
      width={variant === "lockup" ? 416 : 389}
      height={variant === "lockup" ? 333 : 259}
      className={cn("block h-auto", !framed && className, framed && "h-7 w-auto")}
    />
  );
  if (!framed) return img;
  return (
    <div className={cn("inline-flex items-center rounded-2xl bg-primary px-3.5 py-2 shadow-card", className)}>{img}</div>
  );
}
