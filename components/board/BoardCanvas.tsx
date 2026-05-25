"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, {
  Controls,
  MiniMap,
  MarkerType,
  applyNodeChanges,
  type Connection,
  type Edge as FlowEdge,
  type Node as FlowNode,
  type NodeChange,
  type NodeDragHandler
} from "reactflow";
import { DetectiveNode } from "@/components/board/DetectiveNode";
import { useBoardStore } from "@/store/board-store";
import type { BoardEdge, BoardNode } from "@/types/board";

const nodeTypes = {
  detective: DetectiveNode
};

function edgeDash(edge: BoardEdge) {
  if (edge.lineStyle === "dashed") {
    return "10 8";
  }
  if (edge.lineStyle === "dotted") {
    return "2 8";
  }
  return undefined;
}

function edgeMarkers(edge: BoardEdge) {
  const markerEnd =
    edge.direction === "one_way" || edge.direction === "two_way"
      ? { type: MarkerType.ArrowClosed, color: edge.color }
      : undefined;
  const markerStart =
    edge.direction === "two_way" ? { type: MarkerType.ArrowClosed, color: edge.color } : undefined;
  return { markerEnd, markerStart };
}

function matchesFilters(node: BoardNode, query: string, year: string) {
  const normalized = query.trim().toLowerCase();
  const text = `${node.name} ${node.actorName ?? ""} ${node.yearEra ?? ""} ${node.notes} ${node.tags.join(" ")}`.toLowerCase();
  const matchesQuery = !normalized || text.includes(normalized);
  const matchesYear = year === "all" || (node.yearEra || "unassigned") === year;
  return matchesQuery && matchesYear;
}

export function BoardCanvas() {
  const graph = useBoardStore((state) => state.graph);
  const searchQuery = useBoardStore((state) => state.searchQuery);
  const yearFilter = useBoardStore((state) => state.yearFilter);
  const readOnly = useBoardStore((state) => state.readOnly);
  const addEdge = useBoardStore((state) => state.addEdge);
  const updateNodePosition = useBoardStore((state) => state.updateNodePosition);
  const selectNode = useBoardStore((state) => state.selectNode);
  const selectEdge = useBoardStore((state) => state.selectEdge);
  const deleteEdge = useBoardStore((state) => state.deleteEdge);

  const visibleNodeIds = useMemo(() => {
    if (!graph) {
      return new Set<string>();
    }
    return new Set(
      graph.nodes
        .filter((node) => matchesFilters(node, searchQuery, yearFilter))
        .map((node) => node.id)
    );
  }, [graph, searchQuery, yearFilter]);

  const derivedNodes = useMemo<FlowNode[]>(() => {
    if (!graph) {
      return [];
    }

    return graph.nodes
      .filter((node) => visibleNodeIds.has(node.id))
      .map((node) => ({
        id: node.id,
        type: "detective",
        position: { x: node.positionX, y: node.positionY },
        data: { node, readOnly },
        draggable: !readOnly
      }));
  }, [graph, readOnly, visibleNodeIds]);

  const derivedEdges = useMemo<FlowEdge[]>(() => {
    if (!graph) {
      return [];
    }

    return graph.edges
      .filter((edge) => visibleNodeIds.has(edge.sourceNodeId) && visibleNodeIds.has(edge.targetNodeId))
      .map((edge) => ({
        id: edge.id,
        source: edge.sourceNodeId,
        target: edge.targetNodeId,
        label: edge.label || edge.relationshipType,
        type: "smoothstep",
        animated: edge.confidence !== "confirmed",
        style: {
          stroke: edge.color,
          strokeWidth: edge.confidence === "confirmed" ? 3 : 2.5,
          strokeDasharray: edgeDash(edge)
        },
        labelStyle: {
          fill: "#f7f0df",
          fontWeight: 700,
          fontSize: 12
        },
        labelBgStyle: {
          fill: "rgba(9, 11, 15, 0.86)",
          stroke: edge.color,
          strokeWidth: 1
        },
        labelBgPadding: [8, 4],
        ...edgeMarkers(edge)
      }));
  }, [graph, visibleNodeIds]);

  const [flowNodes, setFlowNodes] = useState<FlowNode[]>(derivedNodes);

  useEffect(() => {
    setFlowNodes(derivedNodes);
  }, [derivedNodes]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setFlowNodes((nodes) => applyNodeChanges(changes, nodes));
  }, []);

  const onNodeDragStop = useCallback<NodeDragHandler>(
    (_event, node) => {
      updateNodePosition(node.id, node.position.x, node.position.y, true);
    },
    [updateNodePosition]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target || readOnly) {
        return;
      }
      addEdge({
        sourceNodeId: connection.source,
        targetNodeId: connection.target,
        relationshipType: "mystery",
        label: "mystery"
      });
    },
    [addEdge, readOnly]
  );

  if (!graph) {
    return (
      <div className="flex h-full items-center justify-center bg-ink-950 text-cork-100">
        Loading board...
      </div>
    );
  }

  return (
    <div id="chronoboard-canvas" className="h-full w-full board-grid">
      <ReactFlow
        nodes={flowNodes}
        edges={derivedEdges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeDragStop={onNodeDragStop}
        onConnect={onConnect}
        onNodeClick={(_event, node) => selectNode(node.id)}
        onEdgeClick={(_event, edge) => selectEdge(edge.id)}
        onPaneClick={() => {
          selectNode(null);
          selectEdge(null);
        }}
        onEdgesDelete={(edges) => edges.forEach((edge) => deleteEdge(edge.id))}
        deleteKeyCode={readOnly ? null : ["Backspace", "Delete"]}
        fitView
        minZoom={0.2}
        maxZoom={2}
      >
        <Controls className="!border !border-cork-300/20 !bg-ink-950/75 !text-cork-50" />
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => (node.data as { node?: BoardNode }).node?.color ?? "#d9a441"}
          maskColor="rgba(9, 11, 15, 0.72)"
          className="!border !border-cork-300/20 !bg-ink-950/80"
        />
      </ReactFlow>
    </div>
  );
}
