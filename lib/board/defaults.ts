import type {
  BoardEdge,
  BoardGraph,
  BoardNode,
  BoardRecord,
  BoardView,
  EdgeConfidence,
  EdgeDirection,
  EdgeLineStyle,
  EdgeSpoilerStatus,
  NodeKind,
  NodeSpoilerStatus,
  SpoilerSettings
} from "@/types/board";
import { createId, nowIso } from "@/lib/utils";

export const DEFAULT_BLOCKED_KEYWORDS = [
  "death",
  "father",
  "mother",
  "son",
  "daughter",
  "wife",
  "husband",
  "twist",
  "reveal",
  "ending",
  "family tree",
  "explained",
  "wiki",
  "spoiler"
];

export const RELATIONSHIP_COLORS: Record<string, string> = {
  parent: "#ef4444",
  child: "#ef4444",
  married: "#ec4899",
  sibling: "#f59e0b",
  enemy: "#dc2626",
  "same person?": "#8b5cf6",
  "time travel?": "#06b6d4",
  knows: "#3b82f6",
  "killed by": "#991b1b",
  "works with": "#22c55e",
  mystery: "#d9a441"
};

export function defaultSpoilerSettings(overrides?: Partial<SpoilerSettings>): SpoilerSettings {
  return {
    allowedYears: [],
    blockedKeywords: DEFAULT_BLOCKED_KEYWORDS,
    spoilerSafeMode: true,
    ...overrides
  };
}

export function createBoardRecord(input?: Partial<BoardRecord>): BoardRecord {
  const timestamp = nowIso();
  return {
    id: input?.id ?? createId("board"),
    ownerId: input?.ownerId ?? null,
    title: input?.title ?? "Untitled Investigation",
    showTitle: input?.showTitle ?? "Unknown Show",
    currentSeason: input?.currentSeason ?? 1,
    currentEpisode: input?.currentEpisode ?? 1,
    description: input?.description ?? "",
    spoilerSettings: defaultSpoilerSettings(input?.spoilerSettings),
    visibility: input?.visibility ?? "private",
    shareToken: input?.shareToken ?? null,
    createdAt: input?.createdAt ?? timestamp,
    updatedAt: input?.updatedAt ?? timestamp
  };
}

export function createBoardNode(input: Partial<BoardNode> & Pick<BoardNode, "boardId" | "name">): BoardNode {
  const timestamp = nowIso();
  return {
    id: input.id ?? createId("node"),
    boardId: input.boardId,
    type: input.type ?? "character",
    name: input.name,
    actorName: input.actorName ?? "",
    yearEra: input.yearEra ?? "",
    imageUrl: input.imageUrl ?? "",
    notes: input.notes ?? "",
    tags: input.tags ?? [],
    color: input.color ?? "#d9a441",
    spoilerStatus: input.spoilerStatus ?? "safe",
    positionX: input.positionX ?? 80,
    positionY: input.positionY ?? 80,
    data: input.data ?? {},
    createdAt: input.createdAt ?? timestamp,
    updatedAt: input.updatedAt ?? timestamp
  };
}

export function createBoardEdge(
  input: Partial<BoardEdge> & Pick<BoardEdge, "boardId" | "sourceNodeId" | "targetNodeId">
): BoardEdge {
  const timestamp = nowIso();
  return {
    id: input.id ?? createId("edge"),
    boardId: input.boardId,
    sourceNodeId: input.sourceNodeId,
    targetNodeId: input.targetNodeId,
    relationshipType: input.relationshipType ?? "mystery",
    label: input.label ?? input.relationshipType ?? "mystery",
    color: input.color ?? RELATIONSHIP_COLORS[input.relationshipType ?? "mystery"] ?? "#d9a441",
    lineStyle: input.lineStyle ?? "solid",
    direction: input.direction ?? "one_way",
    confidence: input.confidence ?? "unknown",
    spoilerStatus: input.spoilerStatus ?? "safe",
    data: input.data ?? {},
    createdAt: input.createdAt ?? timestamp,
    updatedAt: input.updatedAt ?? timestamp
  };
}

export function createBoardView(input: Partial<BoardView> & Pick<BoardView, "boardId">): BoardView {
  const timestamp = nowIso();
  return {
    id: input.id ?? createId("view"),
    boardId: input.boardId,
    name: input.name ?? "Freeform",
    type: input.type ?? "freeform",
    viewport: input.viewport ?? {},
    layoutData: input.layoutData ?? {},
    createdAt: input.createdAt ?? timestamp,
    updatedAt: input.updatedAt ?? timestamp
  };
}

export const NODE_TYPE_OPTIONS: Array<{ label: string; value: NodeKind }> = [
  { label: "Character", value: "character" },
  { label: "Event", value: "event" },
  { label: "Place", value: "place" },
  { label: "Object", value: "object" },
  { label: "Mystery", value: "mystery" }
];

export const NODE_SPOILER_OPTIONS: Array<{ label: string; value: NodeSpoilerStatus }> = [
  { label: "Safe", value: "safe" },
  { label: "Uncertain", value: "uncertain" },
  { label: "Spoiler hidden", value: "spoiler_hidden" }
];

export const EDGE_LINE_OPTIONS: Array<{ label: string; value: EdgeLineStyle }> = [
  { label: "Solid", value: "solid" },
  { label: "Dashed", value: "dashed" },
  { label: "Dotted", value: "dotted" }
];

export const EDGE_DIRECTION_OPTIONS: Array<{ label: string; value: EdgeDirection }> = [
  { label: "None", value: "none" },
  { label: "One-way", value: "one_way" },
  { label: "Two-way", value: "two_way" }
];

export const EDGE_CONFIDENCE_OPTIONS: Array<{ label: string; value: EdgeConfidence }> = [
  { label: "Confirmed", value: "confirmed" },
  { label: "Theory", value: "theory" },
  { label: "Unknown", value: "unknown" }
];

export const EDGE_SPOILER_OPTIONS: Array<{ label: string; value: EdgeSpoilerStatus }> = [
  { label: "Safe", value: "safe" },
  { label: "Hidden until episode", value: "hidden_until_episode" }
];

export function createDemoGraph(): BoardGraph {
  const board = createBoardRecord({
    id: "demo-board",
    title: "Winden Case Notes",
    showTitle: "Fictional Loop",
    currentSeason: 1,
    currentEpisode: 4,
    description: "Spoiler-free demo board using fake characters and invented relationships.",
    spoilerSettings: defaultSpoilerSettings({ allowedYears: ["1953", "1986", "2019"] })
  });

  const nodes = [
    createBoardNode({
      id: "demo-node-1",
      boardId: board.id,
      name: "Mara Adler",
      actorName: "R. Vale",
      yearEra: "2019",
      notes: "Keeps appearing near the station. Connection to the missing notebook is unknown.",
      tags: ["lead", "station"],
      color: "#d9a441",
      positionX: 110,
      positionY: 110
    }),
    createBoardNode({
      id: "demo-node-2",
      boardId: board.id,
      name: "Jon Bell",
      actorName: "T. Kline",
      yearEra: "1986",
      notes: "Photo found in old archive. Same scar pattern as a current witness.",
      tags: ["archive", "uncertain"],
      color: "#60a5fa",
      positionX: 520,
      positionY: 180
    }),
    createBoardNode({
      id: "demo-node-3",
      boardId: board.id,
      type: "place",
      name: "North Gate",
      yearEra: "1953",
      notes: "The earliest dated reference in the notebook.",
      tags: ["location"],
      color: "#22c55e",
      positionX: 330,
      positionY: 430
    })
  ];

  const edges = [
    createBoardEdge({
      id: "demo-edge-1",
      boardId: board.id,
      sourceNodeId: nodes[0].id,
      targetNodeId: nodes[1].id,
      relationshipType: "same person?",
      label: "same person?",
      color: "#8b5cf6",
      lineStyle: "dashed",
      confidence: "theory"
    }),
    createBoardEdge({
      id: "demo-edge-2",
      boardId: board.id,
      sourceNodeId: nodes[1].id,
      targetNodeId: nodes[2].id,
      relationshipType: "mystery",
      label: "seen near",
      color: "#d9a441",
      confidence: "unknown"
    })
  ];

  return {
    board,
    nodes,
    edges,
    imageAssets: [],
    views: [
      createBoardView({ boardId: board.id, name: "Freeform", type: "freeform" }),
      createBoardView({ boardId: board.id, name: "Timeline", type: "timeline" }),
      createBoardView({ boardId: board.id, name: "Theory Tree", type: "theory_tree" })
    ]
  };
}
