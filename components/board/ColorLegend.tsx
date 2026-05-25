"use client";

import { RELATIONSHIP_COLORS } from "@/lib/board/defaults";

export function ColorLegend() {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-cork-100/70">Legend</h3>
      <div className="grid gap-2">
        {Object.entries(RELATIONSHIP_COLORS).map(([label, color]) => (
          <div key={label} className="flex items-center gap-2 text-sm text-cork-100">
            <span className="h-1.5 w-8 rounded-full" style={{ backgroundColor: color }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
