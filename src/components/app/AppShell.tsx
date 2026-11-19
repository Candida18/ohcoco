import type { ReactNode } from "react";

import { BottomNav } from "@/components/app/BottomNav";
import { cn } from "@/lib/utils";

/** Phone-sized app frame. On desktop it centres like a device on a chocolate stage. */
export function AppShell({
  children,
  nav = true,
  className,
}: {
  children: ReactNode;
  nav?: boolean;
  className?: string;
}) {
  return (
    <div className="flex min-h-dvh justify-center bg-stage">
      <div
        className={cn(
          "relative flex min-h-dvh w-full max-w-[440px] flex-col overflow-x-hidden bg-background shadow-phone",
          className,
        )}
      >
        <main className={cn("flex-1", nav && "pb-28")}>{children}</main>
        {nav && <BottomNav />}
      </div>
    </div>
  );
}
