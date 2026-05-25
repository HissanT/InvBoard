"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useBoardStore } from "@/store/board-store";
import { useMemo, useState } from "react";

export function TimelinePanel() {
  const graph = useBoardStore((state) => state.graph);
  const yearFilter = useBoardStore((state) => state.yearFilter);
  const setYearFilter = useBoardStore((state) => state.setYearFilter);
  const updateBoard = useBoardStore((state) => state.updateBoard);
  const readOnly = useBoardStore((state) => state.readOnly);
  const [newEra, setNewEra] = useState("");

  const eras = useMemo(() => {
    const configured = graph?.board.spoilerSettings.allowedYears ?? [];
    const fromNodes = graph?.nodes.map((node) => node.yearEra).filter(Boolean) as string[] | undefined;
    return Array.from(new Set([...(configured ?? []), ...(fromNodes ?? [])])).sort();
  }, [graph]);

  if (!graph) {
    return null;
  }

  function addEra() {
    const era = newEra.trim();
    if (!era || !graph) {
      return;
    }
    updateBoard({
      spoilerSettings: {
        ...graph.board.spoilerSettings,
        allowedYears: Array.from(new Set([...graph.board.spoilerSettings.allowedYears, era])).sort()
      }
    });
    setNewEra("");
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-cork-100/70">Years</h3>
        <Button variant={yearFilter === "all" ? "primary" : "ghost"} className="h-7 px-2 py-1 text-xs" onClick={() => setYearFilter("all")}>
          All
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {eras.map((era) => (
          <button
            key={era}
            className={`rounded-full border px-3 py-1 text-sm transition ${
              yearFilter === era
                ? "border-cork-300 bg-cork-300 text-ink-950"
                : "border-cork-300/25 bg-white/[0.05] text-cork-100 hover:border-cork-300/55"
            }`}
            onClick={() => setYearFilter(era)}
          >
            {era}
          </button>
        ))}
        {eras.length === 0 ? <p className="text-sm text-cork-100/60">No eras yet.</p> : null}
      </div>
      {!readOnly ? (
        <div className="flex gap-2">
          <Input placeholder="2052" value={newEra} onChange={(event) => setNewEra(event.target.value)} />
          <Button onClick={addEra} disabled={!newEra.trim()}>
            Add
          </Button>
        </div>
      ) : null}
    </section>
  );
}
