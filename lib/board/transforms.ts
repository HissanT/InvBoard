import type {
  BoardEdge,
  BoardGraph,
  BoardNode,
  BoardRecord,
  BoardSummary,
  BoardView,
  ImageAsset,
  SpoilerSettings
} from "@/types/board";
import { defaultSpoilerSettings } from "@/lib/board/defaults";

type DbBoard = {
  id: string;
  owner_id?: string | null;
  title: string;
  show_title: string;
  current_season: number;
  current_episode: number;
  description: string | null;
  spoiler_settings: unknown;
  visibility?: "private" | "share_link";
  share_token?: string | null;
  created_at: string;
  updated_at: string;
};

type DbNode = {
  id: string;
  board_id: string;
  type: BoardNode["type"];
  name: string;
  actor_name: string | null;
  year_era: string | null;
  image_url: string | null;
  notes: string | null;
  tags: string[] | null;
  color: string | null;
  spoiler_status: BoardNode["spoilerStatus"];
  position_x: number;
  position_y: number;
  data: unknown;
  created_at: string;
  updated_at: string;
};

type DbEdge = {
  id: string;
  board_id: string;
  source_node_id: string;
  target_node_id: string;
  relationship_type: string;
  label: string | null;
  color: string | null;
  line_style: BoardEdge["lineStyle"];
  direction: BoardEdge["direction"];
  confidence: BoardEdge["confidence"];
  spoiler_status: BoardEdge["spoilerStatus"];
  data: unknown;
  created_at: string;
  updated_at: string;
};

type DbImageAsset = {
  id: string;
  board_id: string;
  node_id: string | null;
  image_url: string;
  thumbnail_url: string | null;
  source_url: string | null;
  source_domain: string | null;
  title: string | null;
  approved_by_user: boolean;
  safety_flags: unknown;
  created_at: string;
};

type DbBoardView = {
  id: string;
  board_id: string;
  name: string;
  type: BoardView["type"];
  viewport: unknown;
  layout_data: unknown;
  created_at: string;
  updated_at: string;
};

function objectOrEmpty(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function parseSpoilerSettings(value: unknown): SpoilerSettings {
  const settings = objectOrEmpty(value);
  return defaultSpoilerSettings({
    allowedYears: Array.isArray(settings.allowedYears)
      ? settings.allowedYears.map(String)
      : [],
    blockedKeywords: Array.isArray(settings.blockedKeywords)
      ? settings.blockedKeywords.map(String)
      : undefined,
    spoilerSafeMode:
      typeof settings.spoilerSafeMode === "boolean" ? settings.spoilerSafeMode : undefined
  });
}

export function fromDbBoard(row: DbBoard): BoardRecord {
  return {
    id: row.id,
    ownerId: row.owner_id ?? null,
    title: row.title,
    showTitle: row.show_title,
    currentSeason: row.current_season,
    currentEpisode: row.current_episode,
    description: row.description ?? "",
    spoilerSettings: parseSpoilerSettings(row.spoiler_settings),
    visibility: row.visibility ?? "private",
    shareToken: row.share_token ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function toDbBoard(board: BoardRecord) {
  return {
    id: board.id,
    owner_id: board.ownerId,
    title: board.title,
    show_title: board.showTitle,
    current_season: board.currentSeason,
    current_episode: board.currentEpisode,
    description: board.description,
    spoiler_settings: board.spoilerSettings,
    visibility: board.visibility,
    share_token: board.shareToken ?? null
  };
}

export function fromDbNode(row: DbNode): BoardNode {
  return {
    id: row.id,
    boardId: row.board_id,
    type: row.type,
    name: row.name,
    actorName: row.actor_name,
    yearEra: row.year_era,
    imageUrl: row.image_url,
    notes: row.notes ?? "",
    tags: row.tags ?? [],
    color: row.color ?? "#d9a441",
    spoilerStatus: row.spoiler_status,
    positionX: row.position_x,
    positionY: row.position_y,
    data: objectOrEmpty(row.data),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function toDbNode(node: BoardNode) {
  return {
    id: node.id,
    board_id: node.boardId,
    type: node.type,
    name: node.name,
    actor_name: node.actorName || null,
    year_era: node.yearEra || null,
    image_url: node.imageUrl || null,
    notes: node.notes,
    tags: node.tags,
    color: node.color,
    spoiler_status: node.spoilerStatus,
    position_x: node.positionX,
    position_y: node.positionY,
    data: node.data
  };
}

export function fromDbEdge(row: DbEdge): BoardEdge {
  return {
    id: row.id,
    boardId: row.board_id,
    sourceNodeId: row.source_node_id,
    targetNodeId: row.target_node_id,
    relationshipType: row.relationship_type,
    label: row.label ?? "",
    color: row.color ?? "#d9a441",
    lineStyle: row.line_style,
    direction: row.direction,
    confidence: row.confidence,
    spoilerStatus: row.spoiler_status,
    data: objectOrEmpty(row.data),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function toDbEdge(edge: BoardEdge) {
  return {
    id: edge.id,
    board_id: edge.boardId,
    source_node_id: edge.sourceNodeId,
    target_node_id: edge.targetNodeId,
    relationship_type: edge.relationshipType,
    label: edge.label,
    color: edge.color,
    line_style: edge.lineStyle,
    direction: edge.direction,
    confidence: edge.confidence,
    spoiler_status: edge.spoilerStatus,
    data: edge.data
  };
}

export function fromDbImageAsset(row: DbImageAsset): ImageAsset {
  return {
    id: row.id,
    boardId: row.board_id,
    nodeId: row.node_id,
    imageUrl: row.image_url,
    thumbnailUrl: row.thumbnail_url,
    sourceUrl: row.source_url,
    sourceDomain: row.source_domain,
    title: row.title,
    approvedByUser: row.approved_by_user,
    safetyFlags: objectOrEmpty(row.safety_flags),
    createdAt: row.created_at
  };
}

export function toDbImageAsset(asset: ImageAsset) {
  return {
    id: asset.id,
    board_id: asset.boardId,
    node_id: asset.nodeId ?? null,
    image_url: asset.imageUrl,
    thumbnail_url: asset.thumbnailUrl ?? null,
    source_url: asset.sourceUrl ?? null,
    source_domain: asset.sourceDomain ?? null,
    title: asset.title ?? null,
    approved_by_user: asset.approvedByUser,
    safety_flags: asset.safetyFlags
  };
}

export function fromDbBoardView(row: DbBoardView): BoardView {
  return {
    id: row.id,
    boardId: row.board_id,
    name: row.name,
    type: row.type,
    viewport: objectOrEmpty(row.viewport),
    layoutData: objectOrEmpty(row.layout_data),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function toDbBoardView(view: BoardView) {
  return {
    id: view.id,
    board_id: view.boardId,
    name: view.name,
    type: view.type,
    viewport: view.viewport,
    layout_data: view.layoutData
  };
}

export function toBoardSummary(graph: BoardGraph, mode: BoardSummary["mode"]): BoardSummary {
  return {
    id: graph.board.id,
    title: graph.board.title,
    showTitle: graph.board.showTitle,
    currentSeason: graph.board.currentSeason,
    currentEpisode: graph.board.currentEpisode,
    description: graph.board.description,
    updatedAt: graph.board.updatedAt,
    mode
  };
}
