import type { BoardGraph } from "@/types/board";

export function exportBoardJson(graph: BoardGraph) {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "chronoboard",
    version: 1,
    graph
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBoardJson(value: string): BoardGraph {
  const parsed = JSON.parse(value) as { graph?: BoardGraph };
  if (!parsed.graph?.board || !Array.isArray(parsed.graph.nodes) || !Array.isArray(parsed.graph.edges)) {
    throw new Error("This file does not look like a ChronoBoard export.");
  }
  return parsed.graph;
}
