import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
}

export function Button({ className, variant = "secondary", icon, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-9 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-cork-300 text-ink-950 hover:bg-cork-100",
        variant === "secondary" &&
          "border border-cork-300/25 bg-white/[0.06] text-cork-50 hover:border-cork-300/55 hover:bg-white/[0.1]",
        variant === "ghost" && "text-cork-100 hover:bg-white/[0.08]",
        variant === "danger" && "border border-red-500/35 bg-red-950/40 text-red-100 hover:bg-red-900/60",
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
