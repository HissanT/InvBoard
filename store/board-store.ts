"use client";

import { create } from "zustand";
import type {
  BoardEdge,
  BoardGraph,
  BoardNode,
  BoardRecord,
  BoardViewType,
  ImageAsset,
  SaveMode
} from "@/types/board";
import { createBoardEdge, createBoardNode } from "@/lib/board/defaults";
import { saveBoardGraph } from "@/lib/board/persistence";
import { createId, nowIso } from "@/lib/utils";

type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";
type SelectedItem = { type: "node"; id: string } | { type: "edge"; id: string } | null;

interface BoardStore {
  graph: BoardGraph | null;
  mode: SaveMode;
  readOnly: boolean;
  selected: SelectedItem;
  searchQuery: string;
  yearFilter: string;
  activeView: BoardViewType;
  saveStatus: SaveStatus;
  lastError?: string;
  history: BoardGraph[];
  future: BoardGraph[];
  setGraph: (graph: BoardGraph | null, mode?: SaveMode, readOnly?: boolean) => void;
  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setYearFilter: (year: string) => void;
  setActiveView: (view: BoardViewType) => void;
  updateBoard: (patch: Partial<BoardRecord>) => void;
  addNode: (input?: Partial<BoardNode>) => BoardNode | null;
  updateNode: (id: string, patch: Partial<BoardNode>) => void;
  updateNodePosition: (id: string, positionX: number, positionY: number, recordHistory?: boolean) => void;
  deleteNode: (id: string) => void;
  duplicateNode: (id: string) => void;
  addEdge: (input: Partial<BoardEdge> & Pick<BoardEdge, "sourceNodeId" | "targetNodeId">) => BoardEdge | null;
  updateEdge: (id: string, patch: Partial<BoardEdge>) => void;
  deleteEdge: (id: string) => void;
  addImageAsset: (asset: ImageAsset, nodeId?: string) => void;
  undo: () => void;
  redo: () => void;
  save: () => Promise<void>;
  markSaved: () => void;
}

function cloneGraph(graph: BoardGraph): BoardGraph {
  return JSON.parse(JSON.stringify(graph)) as BoardGraph;
}

function withUpdatedBoard(graph: BoardGraph): BoardGraph {
  return {
    ...graph,
    board: {
      ...graph.board,
      updatedAt: nowIso()
    }
  };
}

export const useBoardStore = create<BoardStore>((set, get) => {
  function commit(nextGraph: BoardGraph, recordHistory = true) {
    const { graph, readOnly, history } = get();
    if (readOnly) {
      return;
    }

    set({
      graph: withUpdatedBoard(nextGraph),
      saveStatus: "dirty",
      lastError: undefined,
      history: recordHistory && graph ? [cloneGraph(graph), ...history].slice(0, 40) : history,
      future: recordHistory ? [] : get().future
    });
  }

  return {
    graph: null,
    mode: "local",
    readOnly: false,
    selected: null,
    searchQuery: "",
    yearFilter: "all",
    activeView: "freeform",
    saveStatus: "idle",
    history: [],
    future: [],
    setGraph: (graph, mode = "local", readOnly = false) =>
      set({
        graph,
        mode,
        readOnly,
        selected: null,
        searchQuery: "",
        yearFilter: "all",
        activeView: "freeform",
        saveStatus: graph ? "saved" : "idle",
        lastError: undefined,
        history: [],
        future: []
      }),
    selectNode: (id) => set({ selected: id ? { type: "node", id } : null }),
    selectEdge: (id) => set({ selected: id ? { type: "edge", id } : null }),
    setSearchQuery: (query) => set({ searchQuery: query }),
    setYearFilter: (year) => set({ yearFilter: year }),
    setActiveView: (view) => set({ activeView: view }),
    updateBoard: (patch) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      commit({ ...graph, board: { ...graph.board, ...patch } });
    },
    addNode: (input) => {
      const graph = get().graph;
      if (!graph) {
        return null;
      }
      const node = createBoardNode({
        boardId: graph.board.id,
        name: input?.name?.trim() || "Unknown",
        positionX: 120 + graph.nodes.length * 36,
        positionY: 120 + graph.nodes.length * 28,
        ...input
      });
      commit({ ...graph, nodes: [...graph.nodes, node] });
      set({ selected: { type: "node", id: node.id } });
      return node;
    },
    updateNode: (id, patch) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      commit({
        ...graph,
        nodes: graph.nodes.map((node) =>
          node.id === id ? { ...node, ...patch, updatedAt: nowIso() } : node
        )
      });
    },
    updateNodePosition: (id, positionX, positionY, recordHistory = false) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      commit(
        {
          ...graph,
          nodes: graph.nodes.map((node) =>
            node.id === id ? { ...node, positionX, positionY, updatedAt: nowIso() } : node
          )
        },
        recordHistory
      );
    },
    deleteNode: (id) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      commit({
        ...graph,
        nodes: graph.nodes.filter((node) => node.id !== id),
        edges: graph.edges.filter((edge) => edge.sourceNodeId !== id && edge.targetNodeId !== id)
      });
      set({ selected: null });
    },
    duplicateNode: (id) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      const source = graph.nodes.find((node) => node.id === id);
      if (!source) {
        return;
      }
      const duplicate = createBoardNode({
        ...source,
        id: createId(),
        name: `${source.name} copy`,
        positionX: source.positionX + 42,
        positionY: source.positionY + 42,
        createdAt: nowIso(),
        updatedAt: nowIso()
      });
      commit({ ...graph, nodes: [...graph.nodes, duplicate] });
      set({ selected: { type: "node", id: duplicate.id } });
    },
    addEdge: (input) => {
      const graph = get().graph;
      if (!graph || input.sourceNodeId === input.targetNodeId) {
        return null;
      }
      const edge = createBoardEdge({
        boardId: graph.board.id,
        ...input
      });
      commit({ ...graph, edges: [...graph.edges, edge] });
      set({ selected: { type: "edge", id: edge.id } });
      return edge;
    },
    updateEdge: (id, patch) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      commit({
        ...graph,
        edges: graph.edges.map((edge) =>
          edge.id === id ? { ...edge, ...patch, updatedAt: nowIso() } : edge
        )
      });
    },
    deleteEdge: (id) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      commit({ ...graph, edges: graph.edges.filter((edge) => edge.id !== id) });
      set({ selected: null });
    },
    addImageAsset: (asset, nodeId) => {
      const graph = get().graph;
      if (!graph) {
        return;
      }
      const nextAsset = { ...asset, boardId: graph.board.id, nodeId: nodeId ?? asset.nodeId ?? null };
      commit({
        ...graph,
        imageAssets: [...graph.imageAssets, nextAsset],
        nodes: nodeId
          ? graph.nodes.map((node) =>
              node.id === nodeId ? { ...node, imageUrl: nextAsset.imageUrl, updatedAt: nowIso() } : node
            )
          : graph.nodes
      });
    },
    undo: () => {
      const { graph, history, future, readOnly } = get();
      if (readOnly || !graph || history.length === 0) {
        return;
      }
      const [previous, ...rest] = history;
      set({
        graph: previous,
        history: rest,
        future: [cloneGraph(graph), ...future].slice(0, 40),
        saveStatus: "dirty"
      });
    },
    redo: () => {
      const { graph, history, future, readOnly } = get();
      if (readOnly || !graph || future.length === 0) {
        return;
      }
      const [next, ...rest] = future;
      set({
        graph: next,
        history: graph ? [cloneGraph(graph), ...history].slice(0, 40) : history,
        future: rest,
        saveStatus: "dirty"
      });
    },
    save: async () => {
      const { graph, readOnly } = get();
      if (!graph || readOnly) {
        return;
      }
      set({ saveStatus: "saving", lastError: undefined });
      try {
        const saved = await saveBoardGraph(graph);
        set({
          graph: saved.graph,
          mode: saved.mode,
          saveStatus: "saved",
          lastError: undefined
        });
      } catch (error) {
        set({
          saveStatus: "error",
          lastError: error instanceof Error ? error.message : "Unable to save board."
        });
      }
    },
    markSaved: () => set({ saveStatus: "saved" })
  };
});
