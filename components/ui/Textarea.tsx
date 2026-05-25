import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full resize-y rounded-md border border-cork-300/20 bg-ink-950/70 px-3 py-2 text-sm text-cork-50 outline-none transition placeholder:text-cork-100/38 focus:border-cork-300/65 focus:ring-2 focus:ring-cork-300/15",
        className
      )}
      {...props}
    />
  );
}
