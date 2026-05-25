"use client";

import { useState } from "react";
import { Download, FileInput, ImageDown, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { exportBoardJson, parseBoardJson } from "@/lib/board/import-export";
import { importBoard } from "@/lib/board/persistence";
import { useBoardStore } from "@/store/board-store";

interface ImportExportModalProps {
  open: boolean;
  onClose: () => void;
}

function downloadText(filename: string, text: string, type = "application/json") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ImportExportModal({ open, onClose }: ImportExportModalProps) {
  const graph = useBoardStore((state) => state.graph);
  const setGraph = useBoardStore((state) => state.setGraph);
  const [importText, setImportText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function exportJson() {
    if (!graph) {
      return;
    }
    downloadText(`${graph.board.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-chronoboard.json`, exportBoardJson(graph));
  }

  async function importJson() {
    setError("");
    setBusy(true);
    try {
      const parsed = parseBoardJson(importText);
      const imported = await importBoard(parsed);
      setGraph(imported.graph, imported.mode);
      onClose();
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : "Import failed.");
    } finally {
      setBusy(false);
    }
  }

  async function exportScreenshot() {
    setError("");
    const canvas = document.getElementById("chronoboard-canvas");
    if (!canvas || !graph) {
      setError("The board canvas is not ready for screenshot export.");
      return;
    }

    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(canvas, {
        cacheBust: true,
        pixelRatio: 1.5,
        backgroundColor: "#23160f"
      });
      const anchor = document.createElement("a");
      anchor.href = dataUrl;
      anchor.download = `${graph.board.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-board.png`;
      anchor.click();
    } catch (screenshotError) {
      setError(
        screenshotError instanceof Error
          ? screenshotError.message
          : "Screenshot export failed. Try JSON export instead."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} title="Import / export" onClose={onClose}>
      <div className="grid gap-4 md:grid-cols-3">
        <Button variant="primary" icon={<Download className="h-4 w-4" />} onClick={exportJson} disabled={!graph}>
          Export JSON
        </Button>
        <Button icon={<ImageDown className="h-4 w-4" />} onClick={exportScreenshot} disabled={!graph || busy}>
          Export PNG
        </Button>
        <label className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-cork-300/25 bg-white/[0.06] px-3 py-2 text-sm font-medium text-cork-50 transition hover:border-cork-300/55">
          <FileInput className="h-4 w-4" />
          Load file
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) {
                return;
              }
              void file.text().then(setImportText);
            }}
          />
        </label>
      </div>
      <label className="mt-5 block space-y-2">
        <span className="text-sm font-medium text-cork-50">Import JSON</span>
        <Textarea
          value={importText}
          onChange={(event) => setImportText(event.target.value)}
          placeholder="Paste a ChronoBoard JSON export here."
          className="min-h-48 font-mono text-xs"
        />
      </label>
      {error ? <p className="mt-3 text-sm text-red-200">{error}</p> : null}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          icon={<Upload className="h-4 w-4" />}
          onClick={importJson}
          disabled={!importText.trim() || busy}
        >
          Import as copy
        </Button>
      </div>
    </Modal>
  );
}
