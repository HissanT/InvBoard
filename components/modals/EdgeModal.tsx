"use client";

import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import {
  EDGE_CONFIDENCE_OPTIONS,
  EDGE_DIRECTION_OPTIONS,
  EDGE_LINE_OPTIONS,
  EDGE_SPOILER_OPTIONS,
  RELATIONSHIP_COLORS
} from "@/lib/board/defaults";
import type { BoardEdge } from "@/types/board";

const RELATIONSHIPS = [
  "parent",
  "child",
  "married",
  "sibling",
  "enemy",
  "same person?",
  "time travel?",
  "knows",
  "killed by",
  "works with",
  "mystery"
];

interface EdgeModalProps {
  open: boolean;
  edge?: BoardEdge | null;
  onClose: () => void;
  onSave: (patch: Partial<BoardEdge>) => void;
}

export function EdgeModal({ open, edge, onClose, onSave }: EdgeModalProps) {
  const initial = useMemo(
    () => ({
      relationshipType: edge?.relationshipType ?? "mystery",
      label: edge?.label ?? "mystery",
      color: edge?.color ?? RELATIONSHIP_COLORS.mystery,
      lineStyle: edge?.lineStyle ?? "solid",
      direction: edge?.direction ?? "one_way",
      confidence: edge?.confidence ?? "unknown",
      spoilerStatus: edge?.spoilerStatus ?? "safe"
    }),
    [edge]
  );
  const [form, setForm] = useState(initial);

  useEffect(() => {
    setForm(initial);
  }, [initial, open]);

  function submit() {
    onSave({
      relationshipType: form.relationshipType,
      label: form.label.trim() || form.relationshipType,
      color: form.color,
      lineStyle: form.lineStyle as BoardEdge["lineStyle"],
      direction: form.direction as BoardEdge["direction"],
      confidence: form.confidence as BoardEdge["confidence"],
      spoilerStatus: form.spoilerStatus as BoardEdge["spoilerStatus"]
    });
    onClose();
  }

  return (
    <Modal open={open} title="Edit connection" onClose={onClose}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Relationship</span>
          <Select
            value={form.relationshipType}
            onChange={(event) => {
              const relationshipType = event.target.value;
              setForm({
                ...form,
                relationshipType,
                label: form.label || relationshipType,
                color: RELATIONSHIP_COLORS[relationshipType] ?? form.color
              });
            }}
          >
            {RELATIONSHIPS.map((relationship) => (
              <option key={relationship} value={relationship}>
                {relationship}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Label</span>
          <Input value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Color</span>
          <Input type="color" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} />
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Line style</span>
          <Select
            value={form.lineStyle}
            onChange={(event) => setForm({ ...form, lineStyle: event.target.value as BoardEdge["lineStyle"] })}
          >
            {EDGE_LINE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Arrow direction</span>
          <Select
            value={form.direction}
            onChange={(event) => setForm({ ...form, direction: event.target.value as BoardEdge["direction"] })}
          >
            {EDGE_DIRECTION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5">
          <span className="text-sm text-cork-100">Confidence</span>
          <Select
            value={form.confidence}
            onChange={(event) => setForm({ ...form, confidence: event.target.value as BoardEdge["confidence"] })}
          >
            {EDGE_CONFIDENCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm text-cork-100">Spoiler visibility</span>
          <Select
            value={form.spoilerStatus}
            onChange={(event) =>
              setForm({ ...form, spoilerStatus: event.target.value as BoardEdge["spoilerStatus"] })
            }
          >
            {EDGE_SPOILER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" icon={<Save className="h-4 w-4" />} onClick={submit}>
          Save connection
        </Button>
      </div>
    </Modal>
  );
}
