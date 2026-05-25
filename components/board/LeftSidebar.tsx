"use client";

import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { TimelinePanel } from "@/components/board/TimelinePanel";
import { useBoardStore } from "@/store/board-store";

interface LeftSidebarProps {
  onCreateNode: () => void;
}

export function LeftSidebar({ onCreateNode }: LeftSidebarProps) {
  const graph = useBoardStore((state) => state.graph);
  const searchQuery = useBoardStore((state) => state.searchQuery);
  const setSearchQuery = useBoardStore((state) => state.setSearchQuery);
  const updateBoard = useBoardStore((state) => state.updateBoard);
  const readOnly = useBoardStore((state) => state.readOnly);

  if (!graph) {
    return null;
  }

  const nodeCount = graph.nodes.length;
  const edgeCount = graph.edges.length;

  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-white/10 bg-[#151515]/95 backdrop-blur">
      <div className="space-y-5 overflow-y-auto p-4 scrollbar-thin">
        {!readOnly ? (
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} className="w-full" onClick={onCreateNode}>
            Create card
          </Button>
        ) : null}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-cork-100/70">Find cards</h3>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cork-100/45" />
            <Input
              aria-label="Search cards"
              className="pl-9"
              placeholder="Search cards"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
        </section>
        <TimelinePanel />
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-cork-100/70">Image safety</h3>
          <Toggle
            checked={graph.board.spoilerSettings.spoilerSafeMode}
            disabled={readOnly}
            label="Warn on spoiler words"
            onChange={(spoilerSafeMode) =>
              updateBoard({
                spoilerSettings: {
                  ...graph.board.spoilerSettings,
                  spoilerSafeMode
                }
              })
            }
          />
        </section>
      </div>
      <div className="border-t border-white/10 p-4 text-sm text-cork-100/70">
        <span className="text-cork-50">{nodeCount}</span> cards /{" "}
        <span className="text-cork-50">{edgeCount}</span> connections
      </div>
    </aside>
  );
}
