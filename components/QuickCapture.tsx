"use client";

import { useState, useEffect, useRef } from "react";
import { Note, NoteType, NoteStatus, PARA_TYPES, STATUS_OPTIONS } from "@/lib/types";
import TagSelector from "./TagSelector";

interface Props {
  onSave: (note: Note) => void;
  availableTags: string[];
}

const EMPTY = {
  title: "",
  content: "",
  type: "Notes" as NoteType,
  tags: [] as string[],
  status: null as NoteStatus | null,
  dueDate: "",
};

export default function QuickCapture({ onSave, availableTags }: Props) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showExtra, setShowExtra] = useState(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.content.trim()) {
      setError("Add a title or content.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          dueDate: form.dueDate || null,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      const note = await res.json();
      onSave(note);
      setForm(EMPTY);
      setShowExtra(false);
      titleRef.current?.focus();
    } catch {
      setError("Failed to save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function set<K extends keyof typeof EMPTY>(key: K, val: (typeof EMPTY)[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Title */}
      <textarea
        ref={titleRef}
        rows={2}
        value={form.title}
        onChange={(e) => set("title", e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e as unknown as React.FormEvent);
          }
        }}
        placeholder="capture a thought, idea, link..."
        className="w-full bg-transparent border-0 border-b border-zinc-700 text-zinc-100 text-lg font-mono placeholder-zinc-600 resize-none focus:outline-none focus:border-cyan-500/60 pb-2 leading-tight"
      />

      {/* Content (expanded) */}
      <textarea
        rows={3}
        value={form.content}
        onChange={(e) => set("content", e.target.value)}
        placeholder="details (optional, supports markdown)..."
        className="w-full bg-zinc-900/60 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-300 placeholder-zinc-600 resize-none focus:outline-none focus:border-zinc-600 font-mono"
      />

      {/* Tags */}
      <TagSelector
        available={availableTags}
        selected={form.tags}
        onChange={(tags) => set("tags", tags)}
      />

      {/* Type + Status row */}
      <div className="flex gap-2 flex-wrap">
        <select
          value={form.type}
          onChange={(e) => set("type", e.target.value as NoteType)}
          className="bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-zinc-600 font-mono"
        >
          {PARA_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={form.status ?? ""}
          onChange={(e) =>
            set("status", (e.target.value as NoteStatus) || null)
          }
          className="bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-zinc-600 font-mono"
        >
          <option value="">No status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setShowExtra((v) => !v)}
          className="px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-xs text-zinc-500 hover:text-zinc-300 transition-colors font-mono"
        >
          {showExtra ? "− less" : "+ due date"}
        </button>
      </div>

      {/* Due date */}
      {showExtra && (
        <input
          type="date"
          value={form.dueDate}
          onChange={(e) => set("dueDate", e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-zinc-600 font-mono"
        />
      )}

      {error && <p className="text-red-400 text-xs font-mono">{error}</p>}

      {/* Save */}
      <button
        type="submit"
        disabled={saving}
        className="w-full py-2.5 bg-cyan-500/10 border border-cyan-500/40 rounded text-cyan-400 text-sm font-mono hover:bg-cyan-500/20 hover:border-cyan-500/70 transition-all disabled:opacity-50"
      >
        {saving ? "saving..." : "⌬ capture"}
      </button>
    </form>
  );
}
