"use client";

import { Copy, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useBoardStore } from "@/store/board-store";
import type { BoardEdge, BoardNode } from "@/types/board";

interface InspectorPanelProps {
  onEditNode: (node: BoardNode) => void;
  onEditEdge: (edge: BoardEdge) => void;
  onImageSearch: (node: BoardNode) => void;
}

export function InspectorPanel({ onEditNode, onEditEdge, onImageSearch }: InspectorPanelProps) {
  const graph = useBoardStore((state) => state.graph);
  const selected = useBoardStore((state) => state.selected);
  const deleteNode = useBoardStore((state) => state.deleteNode);
  const duplicateNode = useBoardStore((state) => state.duplicateNode);
  const deleteEdge = useBoardStore((state) => state.deleteEdge);
  const readOnly = useBoardStore((state) => state.readOnly);

  if (!graph) {
    return null;
  }

  const node = selected?.type === "node" ? graph.nodes.find((candidate) => candidate.id === selected.id) : null;
  const edge = selected?.type === "edge" ? graph.edges.find((candidate) => candidate.id === selected.id) : null;

  return (
    <aside className="flex h-full w-[330px] shrink-0 flex-col border-l border-cork-300/15 bg-ink-950/88 backdrop-blur">
      <div className="overflow-y-auto p-4 scrollbar-thin">
        {!node && !edge ? (
          <div className="rounded-md border border-cork-300/15 bg-white/[0.04] p-4 text-sm leading-6 text-cork-100/70">
            Select a card or connection to inspect details. Drag from a card handle to create a relationship string.
          </div>
        ) : null}

        {node ? (
          <div className="space-y-4">
            <div>
              <div className="mb-3 h-36 overflow-hidden rounded-md bg-ink-800">
                {node.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={node.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-cork-100/55">No image</div>
                )}
              </div>
              <h2 className="text-xl font-semibold text-cork-50">{node.name}</h2>
              <p className="text-sm text-cork-100/62">{node.actorName || "No actor set"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>{node.type}</Badge>
              {node.yearEra ? <Badge>{node.yearEra}</Badge> : null}
              <Badge>{node.spoilerStatus}</Badge>
              {node.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
            <p className="whitespace-pre-wrap rounded-md border border-cork-300/15 bg-white/[0.04] p-3 text-sm leading-6 text-cork-100/76">
              {node.notes || "No notes yet."}
            </p>
            {!readOnly ? (
              <div className="grid grid-cols-2 gap-2">
                <Button icon={<Pencil className="h-4 w-4" />} onClick={() => onEditNode(node)}>
                  Edit
                </Button>
                <Button icon={<ImagePlus className="h-4 w-4" />} onClick={() => onImageSearch(node)}>
                  Image
                </Button>
                <Button icon={<Copy className="h-4 w-4" />} onClick={() => duplicateNode(node.id)}>
                  Duplicate
                </Button>
                <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => deleteNode(node.id)}>
                  Delete
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        {edge ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-cork-50">{edge.label || edge.relationshipType}</h2>
              <p className="text-sm text-cork-100/62">
                {graph.nodes.find((candidate) => candidate.id === edge.sourceNodeId)?.name ?? "Source"} to{" "}
                {graph.nodes.find((candidate) => candidate.id === edge.targetNodeId)?.name ?? "Target"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>{edge.relationshipType}</Badge>
              <Badge>{edge.confidence}</Badge>
              <Badge>{edge.direction}</Badge>
              <Badge>{edge.lineStyle}</Badge>
            </div>
            <div className="rounded-md border border-cork-300/15 bg-white/[0.04] p-3 text-sm text-cork-100/76">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-12 rounded-full" style={{ backgroundColor: edge.color }} />
                <span>{edge.color}</span>
              </div>
              <p className="mt-3">Spoiler visibility: {edge.spoilerStatus}</p>
            </div>
            {!readOnly ? (
              <div className="grid grid-cols-2 gap-2">
                <Button icon={<Pencil className="h-4 w-4" />} onClick={() => onEditEdge(edge)}>
                  Edit
                </Button>
                <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => deleteEdge(edge.id)}>
                  Delete
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
