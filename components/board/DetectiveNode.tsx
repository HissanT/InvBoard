"use client";

import { Handle, Position, type NodeProps } from "reactflow";
import { AlertTriangle, Box, Calendar, CircleHelp, MapPin, UserRound, Zap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { BoardNode } from "@/types/board";
import { cn } from "@/lib/utils";

const iconMap = {
  character: UserRound,
  event: Zap,
  place: MapPin,
  object: Box,
  mystery: CircleHelp
};

export function DetectiveNode({ data, selected }: NodeProps<{ node: BoardNode; readOnly: boolean }>) {
  const node = data.node;
  const Icon = iconMap[node.type];
  const spoilerHidden = node.spoilerStatus === "spoiler_hidden";

  return (
    <article
      className={cn(
        "relative w-[230px] rotate-[-0.6deg] rounded-md border bg-[#efe4ce] p-3 text-ink-950 shadow-pin transition",
        selected ? "border-cork-300 ring-2 ring-cork-300/40" : "border-cork-100/40",
        spoilerHidden && "opacity-70"
      )}
      style={{ borderTopColor: node.color, borderTopWidth: 6 }}
    >
      {!data.readOnly && (
        <>
          <Handle type="target" position={Position.Left} />
          <Handle type="source" position={Position.Right} />
          <Handle type="target" position={Position.Top} id="top-target" />
          <Handle type="source" position={Position.Bottom} id="bottom-source" />
        </>
      )}
      <div
        className="absolute left-1/2 top-[-10px] h-5 w-5 -translate-x-1/2 rounded-full border border-red-950/40 bg-red-700 shadow-md"
        aria-hidden="true"
      />
      <div className="overflow-hidden rounded bg-ink-800">
        {node.imageUrl && !spoilerHidden ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={node.imageUrl} alt="" className="h-32 w-full object-cover" />
        ) : (
          <div className="flex h-32 w-full items-center justify-center bg-gradient-to-br from-ink-700 to-ink-950 text-cork-100">
            {spoilerHidden ? <AlertTriangle className="h-9 w-9" /> : <Icon className="h-10 w-10" />}
          </div>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold leading-tight">{spoilerHidden ? "Hidden" : node.name}</h3>
          {node.actorName && !spoilerHidden ? (
            <p className="truncate text-xs text-ink-700">{node.actorName}</p>
          ) : null}
        </div>
        {node.yearEra ? (
          <span className="shrink-0 rounded bg-ink-950 px-2 py-1 text-xs font-semibold text-cork-100">
            {node.yearEra}
          </span>
        ) : null}
      </div>
      <p className="mt-2 line-clamp-3 min-h-10 text-sm leading-5 text-ink-800">
        {spoilerHidden ? "Spoiler hidden until you reveal this card." : node.notes || "No notes yet."}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge className="border-ink-950/10 bg-ink-950/8 text-ink-800">{node.type}</Badge>
        {node.spoilerStatus !== "safe" ? (
          <Badge className="border-red-900/20 bg-red-900/10 text-red-950">{node.spoilerStatus}</Badge>
        ) : null}
        {!spoilerHidden &&
          node.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} className="border-ink-950/10 bg-ink-950/8 text-ink-800">
              {tag}
            </Badge>
          ))}
      </div>
      {node.yearEra ? (
        <div className="mt-3 flex items-center gap-1.5 border-t border-ink-950/10 pt-2 text-xs text-ink-700">
          <Calendar className="h-3.5 w-3.5" />
          era / year evidence
        </div>
      ) : null}
    </article>
  );
}
