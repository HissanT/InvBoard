"use client";

import { useEffect, useState } from "react";
import { BoardCanvas } from "@/components/board/BoardCanvas";
import { BoardTopBar } from "@/components/board/BoardTopBar";
import { InspectorPanel } from "@/components/board/InspectorPanel";
import { LeftSidebar } from "@/components/board/LeftSidebar";
import { EdgeModal } from "@/components/modals/EdgeModal";
import { ImageSearchModal } from "@/components/modals/ImageSearchModal";
import { NodeModal } from "@/components/modals/NodeModal";
import { Button } from "@/components/ui/Button";
import { loadBoard, loadSharedBoard } from "@/lib/board/persistence";
import { useBoardStore } from "@/store/board-store";
import type { BoardEdge, BoardNode } from "@/types/board";

interface BoardWorkspaceProps {
  boardId?: string;
  shareToken?: string;
  readOnly?: boolean;
}

export function BoardWorkspace({ boardId, shareToken, readOnly = false }: BoardWorkspaceProps) {
  const setGraph = useBoardStore((state) => state.setGraph);
  const graph = useBoardStore((state) => state.graph);
  const saveStatus = useBoardStore((state) => state.saveStatus);
  const save = useBoardStore((state) => state.save);
  const addNode = useBoardStore((state) => state.addNode);
  const updateNode = useBoardStore((state) => state.updateNode);
  const updateEdge = useBoardStore((state) => state.updateEdge);
  const yearFilter = useBoardStore((state) => state.yearFilter);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nodeModal, setNodeModal] = useState<{ open: boolean; node: BoardNode | null }>({
    open: false,
    node: null
  });
  const [edgeModal, setEdgeModal] = useState<{ open: boolean; edge: BoardEdge | null }>({
    open: false,
    edge: null
  });
  const [imageModal, setImageModal] = useState<{ open: boolean; node: BoardNode | null }>({
    open: false,
    node: null
  });

  useEffect(() => {
    let active = true;
    async function run() {
      setLoading(true);
      setError("");
      try {
        if (shareToken) {
          const shared = await loadSharedBoard(shareToken);
          if (active) {
            setGraph(shared, "supabase", true);
            if (!shared) {
              setError("Shared board not found or Supabase is not configured.");
            }
          }
          return;
        }

        if (!boardId) {
          setError("No board id was provided.");
          return;
        }

        const loaded = await loadBoard(boardId);
        if (active) {
          setGraph(loaded.graph, loaded.mode, readOnly);
          if (!loaded.graph) {
            setError("Board not found.");
          }
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load board.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void run();
    return () => {
      active = false;
    };
  }, [boardId, readOnly, setGraph, shareToken]);

  useEffect(() => {
    if (readOnly || saveStatus !== "dirty") {
      return;
    }

    const timeout = window.setTimeout(() => {
      void save();
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [readOnly, save, saveStatus, graph]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-ink-950 text-cork-100">Loading board...</div>;
  }

  if (error || !graph) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 p-6 text-cork-100">
        <div className="max-w-md rounded-lg border border-cork-300/20 bg-white/[0.04] p-6">
          <h1 className="text-xl font-semibold text-cork-50">Board unavailable</h1>
          <p className="mt-2 text-sm leading-6 text-cork-100/70">{error || "Board not found."}</p>
          <Button className="mt-5" onClick={() => window.history.back()}>
            Go back
          </Button>
        </div>
      </div>
    );
  }

  const defaultYear = yearFilter !== "all" ? yearFilter : undefined;

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-ink-950 text-cork-50">
      <BoardTopBar />
      <div className="flex min-h-0 flex-1">
        <LeftSidebar onCreateNode={() => setNodeModal({ open: true, node: null })} />
        <section className="min-w-0 flex-1">
          <BoardCanvas />
        </section>
        <InspectorPanel
          onEditNode={(node) => setNodeModal({ open: true, node })}
          onEditEdge={(edge) => setEdgeModal({ open: true, edge })}
          onImageSearch={(node) => setImageModal({ open: true, node })}
        />
      </div>

      <NodeModal
        open={nodeModal.open}
        node={nodeModal.node}
        defaultYear={defaultYear}
        onClose={() => setNodeModal({ open: false, node: null })}
        onSave={(patch) => {
          if (nodeModal.node) {
            updateNode(nodeModal.node.id, patch);
          } else {
            addNode(patch);
          }
        }}
      />
      <EdgeModal
        open={edgeModal.open}
        edge={edgeModal.edge}
        onClose={() => setEdgeModal({ open: false, edge: null })}
        onSave={(patch) => {
          if (edgeModal.edge) {
            updateEdge(edgeModal.edge.id, patch);
          }
        }}
      />
      <ImageSearchModal
        open={imageModal.open}
        node={imageModal.node}
        onClose={() => setImageModal({ open: false, node: null })}
      />
    </main>
  );
}
