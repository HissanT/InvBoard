"use client";

import type { BoardGraph, BoardRecord, BoardSummary, ImageAsset, SaveMode } from "@/types/board";
import { createBoardRecord, createBoardView } from "@/lib/board/defaults";
import {
  fromDbBoard,
  fromDbBoardView,
  fromDbEdge,
  fromDbImageAsset,
  fromDbNode,
  toBoardSummary,
  toDbBoard,
  toDbBoardView,
  toDbEdge,
  toDbImageAsset,
  toDbNode
} from "@/lib/board/transforms";
import {
  createLocalBoard,
  deleteLocalBoard,
  getLocalBoard,
  importLocalBoard,
  listLocalBoards,
  saveLocalBoard
} from "@/lib/board/demo-store";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { createId, nowIso } from "@/lib/utils";

export interface AuthSnapshot {
  mode: SaveMode;
  configured: boolean;
  user: { id: string; email?: string } | null;
}

async function getAuthSnapshot(): Promise<AuthSnapshot> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { mode: "local", configured: false, user: null };
  }

  const { data } = await supabase.auth.getUser();
  const user = data.user ? { id: data.user.id, email: data.user.email ?? undefined } : null;
  return {
    mode: user ? "supabase" : "local",
    configured: isSupabaseConfigured(),
    user
  };
}

export async function getCurrentAuth() {
  return getAuthSnapshot();
}

export async function sendMagicLink(email: string) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/boards` : undefined
    }
  });

  if (error) {
    throw error;
  }
}

export async function signOut() {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
}

async function ensureProfile(user: { id: string; email?: string }) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return;
  }

  await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email ?? null,
    display_name: user.email?.split("@")[0] ?? "Investigator"
  });
}

export async function listBoards(): Promise<{ boards: BoardSummary[]; auth: AuthSnapshot }> {
  const auth = await getAuthSnapshot();
  if (auth.mode === "local") {
    return { boards: listLocalBoards(), auth };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase || !auth.user) {
    return { boards: listLocalBoards(), auth };
  }

  const { data, error } = await supabase
    .from("boards")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  return {
    boards: (data ?? []).map((row) => {
      const board = fromDbBoard(row);
      return {
        id: board.id,
        title: board.title,
        showTitle: board.showTitle,
        currentSeason: board.currentSeason,
        currentEpisode: board.currentEpisode,
        description: board.description,
        updatedAt: board.updatedAt,
        mode: "supabase"
      };
    }),
    auth
  };
}

export async function createBoard(input: Partial<BoardRecord>): Promise<{ graph: BoardGraph; mode: SaveMode }> {
  const auth = await getAuthSnapshot();
  if (auth.mode === "local") {
    return { graph: createLocalBoard(input), mode: "local" };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase || !auth.user) {
    return { graph: createLocalBoard(input), mode: "local" };
  }

  await ensureProfile(auth.user);

  const board = createBoardRecord({
    ...input,
    ownerId: auth.user.id,
    id: createId()
  });

  const { data, error } = await supabase
    .from("boards")
    .insert(toDbBoard(board))
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  const dbBoard = fromDbBoard(data);
  const views = [
    createBoardView({ boardId: dbBoard.id, name: "Freeform", type: "freeform" }),
    createBoardView({ boardId: dbBoard.id, name: "Timeline", type: "timeline" }),
    createBoardView({ boardId: dbBoard.id, name: "Theory Tree", type: "theory_tree" })
  ];

  await supabase.from("board_views").insert(views.map(toDbBoardView));

  return {
    graph: {
      board: dbBoard,
      nodes: [],
      edges: [],
      imageAssets: [],
      views
    },
    mode: "supabase"
  };
}

export async function loadBoard(boardId: string): Promise<{ graph: BoardGraph | null; mode: SaveMode }> {
  const auth = await getAuthSnapshot();
  if (auth.mode === "local") {
    return { graph: getLocalBoard(boardId), mode: "local" };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { graph: getLocalBoard(boardId), mode: "local" };
  }

  const [{ data: boardData, error: boardError }, nodes, edges, assets, views] = await Promise.all([
    supabase.from("boards").select("*").eq("id", boardId).single(),
    supabase.from("nodes").select("*").eq("board_id", boardId),
    supabase.from("edges").select("*").eq("board_id", boardId),
    supabase.from("image_assets").select("*").eq("board_id", boardId),
    supabase.from("board_views").select("*").eq("board_id", boardId)
  ]);

  if (boardError) {
    throw boardError;
  }

  return {
    graph: {
      board: fromDbBoard(boardData),
      nodes: (nodes.data ?? []).map(fromDbNode),
      edges: (edges.data ?? []).map(fromDbEdge),
      imageAssets: (assets.data ?? []).map(fromDbImageAsset),
      views: (views.data ?? []).map(fromDbBoardView)
    },
    mode: "supabase"
  };
}

async function deleteMissingRows(table: "nodes" | "edges" | "image_assets" | "board_views", boardId: string, ids: string[]) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return;
  }

  let query = supabase.from(table).delete().eq("board_id", boardId);
  if (ids.length > 0) {
    query = query.not("id", "in", `(${ids.join(",")})`);
  }
  await query;
}

export async function saveBoardGraph(graph: BoardGraph): Promise<{ graph: BoardGraph; mode: SaveMode }> {
  const auth = await getAuthSnapshot();
  if (auth.mode === "local") {
    return { graph: saveLocalBoard(graph), mode: "local" };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase || !auth.user) {
    return { graph: saveLocalBoard(graph), mode: "local" };
  }

  const timestamp = nowIso();
  const board = { ...graph.board, ownerId: auth.user.id, updatedAt: timestamp };
  const nextGraph = { ...graph, board };

  const { error: boardError } = await supabase
    .from("boards")
    .update(toDbBoard(board))
    .eq("id", board.id);

  if (boardError) {
    throw boardError;
  }

  await Promise.all([
    deleteMissingRows("nodes", board.id, graph.nodes.map((node) => node.id)),
    deleteMissingRows("edges", board.id, graph.edges.map((edge) => edge.id)),
    deleteMissingRows("image_assets", board.id, graph.imageAssets.map((asset) => asset.id)),
    deleteMissingRows("board_views", board.id, graph.views.map((view) => view.id))
  ]);

  await Promise.all([
    graph.nodes.length
      ? supabase.from("nodes").upsert(graph.nodes.map(toDbNode), { onConflict: "id" })
      : Promise.resolve(),
    graph.edges.length
      ? supabase.from("edges").upsert(graph.edges.map(toDbEdge), { onConflict: "id" })
      : Promise.resolve(),
    graph.imageAssets.length
      ? supabase.from("image_assets").upsert(graph.imageAssets.map(toDbImageAsset), { onConflict: "id" })
      : Promise.resolve(),
    graph.views.length
      ? supabase.from("board_views").upsert(graph.views.map(toDbBoardView), { onConflict: "id" })
      : Promise.resolve()
  ]);

  return { graph: nextGraph, mode: "supabase" };
}

export async function deleteBoard(boardId: string) {
  const auth = await getAuthSnapshot();
  if (auth.mode === "local") {
    deleteLocalBoard(boardId);
    return;
  }

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase.from("boards").delete().eq("id", boardId);
    if (error) {
      throw error;
    }
  }
}

export async function importBoard(graph: BoardGraph): Promise<{ graph: BoardGraph; mode: SaveMode }> {
  const auth = await getAuthSnapshot();
  if (auth.mode === "local") {
    return { graph: importLocalBoard(graph), mode: "local" };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase || !auth.user) {
    return { graph: importLocalBoard(graph), mode: "local" };
  }

  const boardId = createId();
  const timestamp = nowIso();
  const nodeIdMap = new Map(graph.nodes.map((node) => [node.id, createId()]));
  const imported: BoardGraph = {
    board: {
      ...graph.board,
      id: boardId,
      ownerId: auth.user.id,
      title: `${graph.board.title} Copy`,
      visibility: "private",
      shareToken: null,
      createdAt: timestamp,
      updatedAt: timestamp
    },
    nodes: graph.nodes.map((node) => ({ ...node, id: nodeIdMap.get(node.id) ?? createId(), boardId })),
    edges: graph.edges.map((edge) => ({
      ...edge,
      id: createId(),
      boardId,
      sourceNodeId: nodeIdMap.get(edge.sourceNodeId) ?? edge.sourceNodeId,
      targetNodeId: nodeIdMap.get(edge.targetNodeId) ?? edge.targetNodeId
    })),
    imageAssets: graph.imageAssets.map((asset) => ({
      ...asset,
      id: createId(),
      boardId,
      nodeId: asset.nodeId ? (nodeIdMap.get(asset.nodeId) ?? null) : null
    })),
    views: graph.views.map((view) => ({ ...view, id: createId("view"), boardId }))
  };

  await ensureProfile(auth.user);
  await supabase.from("boards").insert(toDbBoard(imported.board));
  await saveBoardGraph(imported);
  return { graph: imported, mode: "supabase" };
}

export async function loadSharedBoard(token: string): Promise<BoardGraph | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return null;
  }

  const { data: boardData, error } = await supabase
    .from("boards")
    .select("*")
    .eq("share_token", token)
    .eq("visibility", "share_link")
    .single();

  if (error || !boardData) {
    return null;
  }

  const boardId = boardData.id;
  const [nodes, edges, assets, views] = await Promise.all([
    supabase.from("nodes").select("*").eq("board_id", boardId),
    supabase.from("edges").select("*").eq("board_id", boardId),
    supabase.from("image_assets").select("*").eq("board_id", boardId),
    supabase.from("board_views").select("*").eq("board_id", boardId)
  ]);

  return {
    board: fromDbBoard(boardData),
    nodes: (nodes.data ?? []).map(fromDbNode),
    edges: (edges.data ?? []).map(fromDbEdge),
    imageAssets: (assets.data ?? []).map(fromDbImageAsset),
    views: (views.data ?? []).map(fromDbBoardView)
  };
}

export async function uploadNodeImage(boardId: string, file: File): Promise<ImageAsset> {
  const auth = await getAuthSnapshot();
  if (auth.mode === "local") {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    return {
      id: createId("asset"),
      boardId,
      imageUrl: dataUrl,
      thumbnailUrl: dataUrl,
      sourceUrl: null,
      sourceDomain: "local upload",
      title: file.name,
      approvedByUser: true,
      safetyFlags: { upload: true },
      createdAt: nowIso()
    };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const filePath = `${boardId}/${createId()}-${file.name.replace(/[^a-z0-9_.-]/gi, "_")}`;
  const { error } = await supabase.storage.from("board-images").upload(filePath, file, {
    upsert: false,
    contentType: file.type
  });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from("board-images").getPublicUrl(filePath);
  return {
    id: createId("asset"),
    boardId,
    imageUrl: data.publicUrl,
    thumbnailUrl: data.publicUrl,
    sourceUrl: data.publicUrl,
    sourceDomain: "Supabase Storage",
    title: file.name,
    approvedByUser: true,
    safetyFlags: { upload: true },
    createdAt: nowIso()
  };
}
