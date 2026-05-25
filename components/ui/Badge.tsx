import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-cork-300/25 bg-white/[0.06] px-2 py-0.5 text-xs text-cork-100",
        className
      )}
    >
      {children}
    </span>
  );
}
