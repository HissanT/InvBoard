"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { DEFAULT_BLOCKED_KEYWORDS, defaultSpoilerSettings } from "@/lib/board/defaults";
import { splitTags } from "@/lib/utils";
import type { BoardRecord } from "@/types/board";

interface BoardCreateDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: Partial<BoardRecord>) => Promise<void>;
}

export function BoardCreateDialog({ open, onClose, onCreate }: BoardCreateDialogProps) {
  const defaults = useMemo(() => DEFAULT_BLOCKED_KEYWORDS.join(", "), []);
  const [title, setTitle] = useState("Dark Investigation");
  const [showTitle, setShowTitle] = useState("Dark");
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [description, setDescription] = useState("");
  const [allowedYears, setAllowedYears] = useState("2019, 1986, 1953");
  const [blockedKeywords, setBlockedKeywords] = useState(defaults);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!title.trim() || !showTitle.trim()) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onCreate({
        title: title.trim(),
        showTitle: showTitle.trim(),
        currentSeason: Number(season) || 1,
        currentEpisode: Number(episode) || 1,
        description: description.trim(),
        spoilerSettings: defaultSpoilerSettings({
          allowedYears: splitTags(allowedYears),
          blockedKeywords: splitTags(blockedKeywords)
        })
      });
      onClose();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create board.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} title="Create board" onClose={onClose}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Board title</span>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Show title</span>
          <Input value={showTitle} onChange={(event) => setShowTitle(event.target.value)} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Current season</span>
          <Input type="number" min={0} value={season} onChange={(event) => setSeason(Number(event.target.value))} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Current episode</span>
          <Input type="number" min={0} value={episode} onChange={(event) => setEpisode(Number(event.target.value))} />
        </label>
        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm text-cork-100">Allowed years / eras</span>
          <Input value={allowedYears} onChange={(event) => setAllowedYears(event.target.value)} />
        </label>
        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm text-cork-100">Blocked spoiler keywords</span>
          <Textarea value={blockedKeywords} onChange={(event) => setBlockedKeywords(event.target.value)} />
        </label>
        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm text-cork-100">Description</span>
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
      </div>
      {error ? <p className="mt-3 text-sm text-red-200">{error}</p> : null}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={submit} disabled={busy || !title.trim()}>
          Create
        </Button>
      </div>
    </Modal>
  );
}
