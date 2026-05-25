"use client";

import Link from "next/link";
import { CalendarDays, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { BoardSummary } from "@/types/board";

interface BoardCardProps {
  board: BoardSummary;
  onDelete: (id: string) => void;
}

export function BoardCard({ board, onDelete }: BoardCardProps) {
  return (
    <article className="rounded-lg border border-cork-300/18 bg-white/[0.045] p-4 shadow-pin transition hover:border-cork-300/45">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/boards/${board.id}`} className="text-lg font-semibold text-cork-50 hover:text-cork-300">
            {board.title}
          </Link>
          <p className="mt-1 text-sm text-cork-100/68">{board.showTitle}</p>
        </div>
        <Badge>{board.mode}</Badge>
      </div>
      <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-cork-100/62">
        {board.description || "No description yet."}
      </p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-cork-100/65">
          <CalendarDays className="h-4 w-4" />
          S{board.currentSeason} E{board.currentEpisode}
        </div>
        <Button
          variant="ghost"
          className="h-8 w-8 p-0 text-red-100"
          onClick={() => onDelete(board.id)}
          aria-label={`Delete ${board.title}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </article>
  );
}
