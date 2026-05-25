"use client";

import type { BoardGraph, BoardRecord, BoardSummary } from "@/types/board";
import { createBoardRecord, createBoardView, createDemoGraph } from "@/lib/board/defaults";
import { toBoardSummary } from "@/lib/board/transforms";
import { createId, nowIso } from "@/lib/utils";

const STORAGE_KEY = "chronoboard.graphs.v1";

function readGraphs(): BoardGraph[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const demo = createDemoGraph();
    writeGraphs([demo]);
    return [demo];
  }

  try {
    const parsed = JSON.parse(raw) as BoardGraph[];
    return Array.isArray(parsed) ? parsed : [createDemoGraph()];
  } catch {
    const demo = createDemoGraph();
    writeGraphs([demo]);
    return [demo];
  }
}

function writeGraphs(graphs: BoardGraph[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(graphs));
}

export function listLocalBoards(): BoardSummary[] {
  return readGraphs()
    .map((graph) => toBoardSummary(graph, "local"))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getLocalBoard(boardId: string): BoardGraph | null {
  return readGraphs().find((graph) => graph.board.id === boardId) ?? null;
}

export function createLocalBoard(input: Partial<BoardRecord>): BoardGraph {
  const board = createBoardRecord({
    ...input,
    id: createId("board"),
    ownerId: null
  });
  const graph: BoardGraph = {
    board,
    nodes: [],
    edges: [],
    imageAssets: [],
    views: [
      createBoardView({ boardId: board.id, name: "Freeform", type: "freeform" }),
      createBoardView({ boardId: board.id, name: "Timeline", type: "timeline" }),
      createBoardView({ boardId: board.id, name: "Theory Tree", type: "theory_tree" })
    ]
  };
  writeGraphs([graph, ...readGraphs()]);
  return graph;
}

export function saveLocalBoard(graph: BoardGraph) {
  const timestamp = nowIso();
  const nextGraph = {
    ...graph,
    board: {
      ...graph.board,
      updatedAt: timestamp
    },
    nodes: graph.nodes.map((node) => ({ ...node, updatedAt: node.updatedAt || timestamp })),
    edges: graph.edges.map((edge) => ({ ...edge, updatedAt: edge.updatedAt || timestamp }))
  };
  const graphs = readGraphs();
  const index = graphs.findIndex((candidate) => candidate.board.id === graph.board.id);
  if (index >= 0) {
    graphs[index] = nextGraph;
  } else {
    graphs.unshift(nextGraph);
  }
  writeGraphs(graphs);
  return nextGraph;
}

export function deleteLocalBoard(boardId: string) {
  writeGraphs(readGraphs().filter((graph) => graph.board.id !== boardId));
}

export function importLocalBoard(graph: BoardGraph) {
  const boardId = createId("board");
  const nodeIdMap = new Map(graph.nodes.map((node) => [node.id, createId("node")]));
  const imported: BoardGraph = {
    board: {
      ...graph.board,
      id: boardId,
      ownerId: null,
      title: `${graph.board.title} Copy`,
      visibility: "private",
      shareToken: null,
      createdAt: nowIso(),
      updatedAt: nowIso()
    },
    nodes: graph.nodes.map((node) => ({ ...node, id: nodeIdMap.get(node.id) ?? createId("node"), boardId })),
    edges: graph.edges.map((edge) => ({
      ...edge,
      id: createId("edge"),
      boardId,
      sourceNodeId: nodeIdMap.get(edge.sourceNodeId) ?? edge.sourceNodeId,
      targetNodeId: nodeIdMap.get(edge.targetNodeId) ?? edge.targetNodeId
    })),
    imageAssets: graph.imageAssets.map((asset) => ({
      ...asset,
      id: createId("asset"),
      boardId,
      nodeId: asset.nodeId ? (nodeIdMap.get(asset.nodeId) ?? null) : null
    })),
    views: graph.views.map((view) => ({ ...view, id: createId("view"), boardId }))
  };
  writeGraphs([imported, ...readGraphs()]);
  return imported;
}
