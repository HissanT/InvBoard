export type NodeKind = "character" | "event" | "place" | "object" | "mystery";

export type NodeSpoilerStatus = "safe" | "uncertain" | "spoiler_hidden";

export type EdgeLineStyle = "solid" | "dashed" | "dotted";

export type EdgeDirection = "none" | "one_way" | "two_way";

export type EdgeConfidence = "confirmed" | "theory" | "unknown";

export type EdgeSpoilerStatus = "safe" | "hidden_until_episode";

export type BoardVisibility = "private" | "share_link";

export type BoardViewType = "freeform" | "timeline" | "family_tree" | "theory_tree";

export type SaveMode = "local" | "supabase";

export interface SpoilerSettings {
  allowedYears: string[];
  blockedKeywords: string[];
  spoilerSafeMode: boolean;
}

export interface BoardRecord {
  id: string;
  ownerId?: string | null;
  title: string;
  showTitle: string;
  currentSeason: number;
  currentEpisode: number;
  description: string;
  spoilerSettings: SpoilerSettings;
  visibility: BoardVisibility;
  shareToken?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BoardNode {
  id: string;
  boardId: string;
  type: NodeKind;
  name: string;
  actorName?: string | null;
  yearEra?: string | null;
  imageUrl?: string | null;
  notes: string;
  tags: string[];
  color: string;
  spoilerStatus: NodeSpoilerStatus;
  positionX: number;
  positionY: number;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface BoardEdge {
  id: string;
  boardId: string;
  sourceNodeId: string;
  targetNodeId: string;
  relationshipType: string;
  label: string;
  color: string;
  lineStyle: EdgeLineStyle;
  direction: EdgeDirection;
  confidence: EdgeConfidence;
  spoilerStatus: EdgeSpoilerStatus;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ImageAsset {
  id: string;
  boardId: string;
  nodeId?: string | null;
  imageUrl: string;
  thumbnailUrl?: string | null;
  sourceUrl?: string | null;
  sourceDomain?: string | null;
  title?: string | null;
  approvedByUser: boolean;
  safetyFlags: Record<string, unknown>;
  createdAt: string;
}

export interface BoardView {
  id: string;
  boardId: string;
  name: string;
  type: BoardViewType;
  viewport: Record<string, unknown>;
  layoutData: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface BoardGraph {
  board: BoardRecord;
  nodes: BoardNode[];
  edges: BoardEdge[];
  imageAssets: ImageAsset[];
  views: BoardView[];
}

export interface BoardSummary {
  id: string;
  title: string;
  showTitle: string;
  currentSeason: number;
  currentEpisode: number;
  description: string;
  updatedAt: string;
  mode: SaveMode;
}

export interface ImageSearchSafetyFlags {
  blockedTerms: string[];
  missingTerms: string[];
  sourcePreference: "official_or_low_spoiler" | "neutral" | "risky";
  warning: boolean;
}

export interface ImageSearchResult {
  title: string;
  thumbnailUrl: string;
  imageUrl: string;
  sourceUrl: string;
  sourceDomain: string;
  snippet: string;
  safetyFlags: ImageSearchSafetyFlags;
  confidenceNotes: string[];
}

export interface ImageSearchResponse {
  provider: "google-cse" | "serpapi" | "none";
  query: string;
  warning: string;
  results: ImageSearchResult[];
  message?: string;
}
