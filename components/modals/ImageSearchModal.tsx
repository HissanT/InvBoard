"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ImagePlus, Search, Upload, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { createId, toDomain } from "@/lib/utils";
import { uploadNodeImage } from "@/lib/board/persistence";
import { useBoardStore } from "@/store/board-store";
import type { BoardNode, ImageAsset, ImageSearchResponse, ImageSearchResult } from "@/types/board";

interface ImageSearchModalProps {
  open: boolean;
  node: BoardNode | null;
  onClose: () => void;
}

export function ImageSearchModal({ open, node, onClose }: ImageSearchModalProps) {
  const graph = useBoardStore((state) => state.graph);
  const addImageAsset = useBoardStore((state) => state.addImageAsset);
  const [characterName, setCharacterName] = useState("");
  const [actorName, setActorName] = useState("");
  const [yearEra, setYearEra] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const [response, setResponse] = useState<ImageSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rejected, setRejected] = useState<Set<string>>(new Set());

  const blockedKeywords = useMemo(
    () => graph?.board.spoilerSettings.blockedKeywords ?? [],
    [graph?.board.spoilerSettings.blockedKeywords]
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    setCharacterName(node?.name ?? "");
    setActorName(node?.actorName ?? "");
    setYearEra(node?.yearEra ?? "");
    setManualUrl("");
    setResponse(null);
    setError("");
    setRejected(new Set());
  }, [node, open]);

  async function runSearch() {
    if (!graph || !characterName.trim()) {
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/image-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterName,
          showTitle: graph.board.showTitle,
          yearEra,
          actorName,
          blockedKeywords
        })
      });
      const data = (await res.json()) as ImageSearchResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Image search failed.");
      }
      setResponse(data);
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : "Image search failed.");
    } finally {
      setLoading(false);
    }
  }

  function acceptResult(result: ImageSearchResult) {
    if (!graph || !node) {
      return;
    }
    const asset: ImageAsset = {
      id: createId(),
      boardId: graph.board.id,
      nodeId: node.id,
      imageUrl: result.imageUrl,
      thumbnailUrl: result.thumbnailUrl,
      sourceUrl: result.sourceUrl,
      sourceDomain: result.sourceDomain,
      title: result.title,
      approvedByUser: true,
      safetyFlags: { ...result.safetyFlags },
      createdAt: new Date().toISOString()
    };
    addImageAsset(asset, node.id);
    onClose();
  }

  function acceptManualUrl() {
    if (!graph || !node || !manualUrl.trim()) {
      return;
    }
    const asset: ImageAsset = {
      id: createId(),
      boardId: graph.board.id,
      nodeId: node.id,
      imageUrl: manualUrl.trim(),
      thumbnailUrl: manualUrl.trim(),
      sourceUrl: manualUrl.trim(),
      sourceDomain: toDomain(manualUrl.trim()) || "manual URL",
      title: `${node.name} manual image`,
      approvedByUser: true,
      safetyFlags: { manualUrl: true },
      createdAt: new Date().toISOString()
    };
    addImageAsset(asset, node.id);
    onClose();
  }

  async function handleUpload(file?: File) {
    if (!graph || !node || !file) {
      return;
    }
    setLoading(true);
    setError("");
    try {
      const asset = await uploadNodeImage(graph.board.id, file);
      addImageAsset(asset, node.id);
      onClose();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} title="Add image" onClose={onClose} className="max-w-5xl">
      <div className="rounded-md border border-amber-300/30 bg-amber-950/25 p-3 text-sm text-amber-100">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Image search results may contain spoilers. Only use approved/saved images if you want
            maximum spoiler safety. Automatic image verification is best-effort, not guaranteed.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Character</span>
          <Input value={characterName} onChange={(event) => setCharacterName(event.target.value)} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Actor</span>
          <Input value={actorName} onChange={(event) => setActorName(event.target.value)} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Year / era</span>
          <Input value={yearEra} onChange={(event) => setYearEra(event.target.value)} />
        </label>
        <div className="flex items-end">
          <Button
            variant="primary"
            icon={<Search className="h-4 w-4" />}
            onClick={runSearch}
            disabled={loading || !characterName.trim()}
            className="w-full"
          >
            Search
          </Button>
        </div>
      </div>

      {response ? (
        <div className="mt-4 rounded-md border border-cork-300/20 bg-ink-950/55 p-3 text-sm text-cork-100">
          <p>
            Provider: <span className="font-semibold text-cork-50">{response.provider}</span>
          </p>
          <p className="mt-1 break-words">
            Query: <span className="text-cork-300">{response.query}</span>
          </p>
          {response.message ? <p className="mt-2 text-amber-100">{response.message}</p> : null}
        </div>
      ) : null}

      {error ? <p className="mt-3 text-sm text-red-200">{error}</p> : null}

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {response?.results.map((result) => {
          const isRejected = rejected.has(result.imageUrl);
          return (
            <article
              key={`${result.imageUrl}-${result.title}`}
              className="overflow-hidden rounded-md border border-cork-300/20 bg-ink-950/60"
            >
              <div className="h-36 bg-ink-800">
                {result.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={result.thumbnailUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-cork-100">
                    <ImagePlus className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="space-y-2 p-3">
                <div className="flex flex-wrap gap-1.5">
                  <Badge>{result.sourceDomain || "unknown source"}</Badge>
                  {result.safetyFlags.warning ? (
                    <Badge className="border-amber-300/30 bg-amber-950/40 text-amber-100">warning</Badge>
                  ) : (
                    <Badge className="border-emerald-300/25 bg-emerald-950/35 text-emerald-100">clean text</Badge>
                  )}
                </div>
                <h3 className="line-clamp-2 text-sm font-semibold text-cork-50">{result.title}</h3>
                <p className="line-clamp-2 text-xs text-cork-100/70">{result.snippet || result.sourceUrl}</p>
                <div className="space-y-1 text-xs text-cork-100/72">
                  {result.confidenceNotes.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <Button
                    variant="primary"
                    icon={<Check className="h-4 w-4" />}
                    className="flex-1"
                    disabled={isRejected}
                    onClick={() => acceptResult(result)}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<X className="h-4 w-4" />}
                    className="flex-1"
                    onClick={() => setRejected(new Set([...rejected, result.imageUrl]))}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 border-t border-cork-300/15 pt-5 md:grid-cols-2">
        <div className="space-y-2">
          <span className="text-sm font-medium text-cork-50">Manual image URL</span>
          <div className="flex gap-2">
            <Input value={manualUrl} onChange={(event) => setManualUrl(event.target.value)} placeholder="https://..." />
            <Button icon={<Check className="h-4 w-4" />} onClick={acceptManualUrl} disabled={!manualUrl.trim()}>
              Use
            </Button>
          </div>
        </div>
        <label className="space-y-2">
          <span className="text-sm font-medium text-cork-50">Manual upload</span>
          <span className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-cork-300/25 bg-white/[0.06] px-3 py-2 text-sm text-cork-50 transition hover:border-cork-300/55">
            <Upload className="h-4 w-4" />
            Upload image
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => void handleUpload(event.target.files?.[0])}
            />
          </span>
        </label>
      </div>
    </Modal>
  );
}
