"use client";

import Link from "next/link";
import { Redo2, Save, Settings, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useBoardStore } from "@/store/board-store";

export function BoardTopBar() {
  const graph = useBoardStore((state) => state.graph);
  const mode = useBoardStore((state) => state.mode);
  const saveStatus = useBoardStore((state) => state.saveStatus);
  const lastError = useBoardStore((state) => state.lastError);
  const save = useBoardStore((state) => state.save);
  const undo = useBoardStore((state) => state.undo);
  const redo = useBoardStore((state) => state.redo);
  const readOnly = useBoardStore((state) => state.readOnly);

  if (!graph) {
    return null;
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 bg-[#151515]/95 px-4 backdrop-blur">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-lg font-semibold text-cork-50">{graph.board.title}</h1>
          <Badge>{readOnly ? "read-only" : mode}</Badge>
          <Badge
            className={
              saveStatus === "error"
                ? "border-red-400/30 bg-red-950/30 text-red-100"
                : saveStatus === "dirty"
                  ? "border-amber-300/30 bg-amber-950/30 text-amber-100"
                  : undefined
            }
          >
            {saveStatus}
          </Badge>
        </div>
        <p className="truncate text-sm text-cork-100/66">
          {graph.board.showTitle} | S{graph.board.currentSeason} E{graph.board.currentEpisode}
          {lastError ? ` | ${lastError}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {!readOnly ? (
          <>
            <Button variant="ghost" className="h-9 w-9 p-0" onClick={undo} aria-label="Undo">
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" className="h-9 w-9 p-0" onClick={redo} aria-label="Redo">
              <Redo2 className="h-4 w-4" />
            </Button>
            <Button icon={<Save className="h-4 w-4" />} onClick={() => void save()}>
              Save
            </Button>
          </>
        ) : null}
        <Link
          href="/settings"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-cork-100 transition hover:bg-white/[0.08]"
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}
