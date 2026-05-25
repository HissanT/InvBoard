"use client";

import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  NODE_SPOILER_OPTIONS,
  NODE_TYPE_OPTIONS
} from "@/lib/board/defaults";
import { joinTags, splitTags } from "@/lib/utils";
import type { BoardNode } from "@/types/board";

interface NodeModalProps {
  open: boolean;
  node?: BoardNode | null;
  defaultYear?: string;
  onClose: () => void;
  onSave: (patch: Partial<BoardNode> & { name: string }) => void;
}

export function NodeModal({ open, node, defaultYear, onClose, onSave }: NodeModalProps) {
  const initial = useMemo(
    () => ({
      name: node?.name ?? "",
      actorName: node?.actorName ?? "",
      type: node?.type ?? "character",
      yearEra: node?.yearEra ?? defaultYear ?? "",
      imageUrl: node?.imageUrl ?? "",
      notes: node?.notes ?? "",
      tags: joinTags(node?.tags ?? []),
      color: node?.color ?? "#d9a441",
      spoilerStatus: node?.spoilerStatus ?? "safe"
    }),
    [defaultYear, node]
  );
  const [form, setForm] = useState(initial);

  useEffect(() => {
    setForm(initial);
  }, [initial, open]);

  function submit() {
    const name = form.name.trim();
    if (!name) {
      return;
    }
    onSave({
      name,
      actorName: form.actorName.trim(),
      type: form.type as BoardNode["type"],
      yearEra: form.yearEra.trim(),
      imageUrl: form.imageUrl.trim(),
      notes: form.notes.trim(),
      tags: splitTags(form.tags),
      color: form.color,
      spoilerStatus: form.spoilerStatus as BoardNode["spoilerStatus"]
    });
    onClose();
  }

  return (
    <Modal open={open} title={node ? "Edit card" : "Create card"} onClose={onClose}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Name</span>
          <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Actor</span>
          <Input value={form.actorName} onChange={(event) => setForm({ ...form, actorName: event.target.value })} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Type</span>
          <Select
            value={form.type}
            onChange={(event) => setForm({ ...form, type: event.target.value as BoardNode["type"] })}
          >
            {NODE_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Year / era</span>
          <Input value={form.yearEra} onChange={(event) => setForm({ ...form, yearEra: event.target.value })} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Accent color</span>
          <Input type="color" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Spoiler status</span>
          <Select
            value={form.spoilerStatus}
            onChange={(event) =>
              setForm({ ...form, spoilerStatus: event.target.value as BoardNode["spoilerStatus"] })
            }
          >
            {NODE_SPOILER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm text-cork-100">Image URL</span>
          <Input value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} />
        </label>
        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm text-cork-100">Notes</span>
          <Textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
        </label>
        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm text-cork-100">Tags</span>
          <Input
            placeholder="lead, family, 2019"
            value={form.tags}
            onChange={(event) => setForm({ ...form, tags: event.target.value })}
          />
        </label>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" icon={<Save className="h-4 w-4" />} onClick={submit} disabled={!form.name.trim()}>
          Save card
        </Button>
      </div>
    </Modal>
  );
}
