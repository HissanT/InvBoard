"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}

export function Modal({ open, title, children, onClose, className }: ModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        className={cn(
          "max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-lg border border-cork-300/25 bg-ink-900 shadow-glow",
          className
        )}
      >
        <div className="flex items-center justify-between border-b border-cork-300/15 px-5 py-4">
          <h2 className="text-lg font-semibold text-cork-50">{title}</h2>
          <Button variant="ghost" className="h-8 w-8 p-0" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="max-h-[calc(92vh-65px)] overflow-y-auto p-5 scrollbar-thin">{children}</div>
      </div>
    </div>
  );
}
