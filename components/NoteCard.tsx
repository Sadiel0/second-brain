"use client";

import { useState } from "react";
import { Note, NoteType, NoteStatus, PARA_TYPES, STATUS_OPTIONS } from "@/lib/types";
import TagSelector from "./TagSelector";

const TYPE_COLORS: Record<NoteType, string> = {
  Projects: "text-violet-400 border-violet-500/40 bg-violet-500/10",
  Areas: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  Resources: "text-amber-400 border-amber-500/40 bg-amber-500/10",
  Notes: "text-cyan-400 border-cyan-500/40 bg-cyan-500/10",
  Archive: "text-zinc-500 border-zinc-600/40 bg-zinc-800/40",
};

const STATUS_COLORS: Record<NoteStatus, string> = {
  "Not started": "text-zinc-500",
  "In progress": "text-amber-400",
  Done: "text-emerald-400",
};

interface Props {
  note: Note;
  availableTags: string[];
  onUpdate: (updated: Note) => void;
  onDelete: (id: string) => void;
}

export default function NoteCard({ note, availableTags, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: note.title,
    content: note.content,
    type: note.type,
    tags: note.tags,
    status: note.status,
    dueDate: note.dueDate ? note.dueDate.split("T")[0] : "",
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function saveEdit() {
    setSaving(true);
    const res = await fetch(`/api/notes/${note.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, dueDate: form.dueDate || null }),
    });
    if (res.ok) {
      const updated = await res.json();
      onUpdate(updated);
      setEditing(false);
    }
    setSaving(false);
  }

  async function handleDelete() {
    setDeleting(true);
    const res = await fetch(`/api/notes/${note.id}`, { method: "DELETE" });
    if (res.ok) onDelete(note.id);
    setDeleting(false);
  }

  const dateStr = new Date(note.createdDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  if (editing) {
    return (
      <div className="border border-zinc-700 rounded-lg p-4 bg-zinc-900 space-y-3">
        <textarea
          rows={2}
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          className="w-full bg-transparent border-b border-zinc-700 text-zinc-100 font-mono text-sm resize-none focus:outline-none focus:border-cyan-500/60 pb-1"
        />
        <textarea
          rows={4}
          value={form.content}
          onChange={(e) => set("content", e.target.value)}
          className="w-full bg-zinc-800/60 border border-zinc-700 rounded px-3 py-2 text-xs text-zinc-300 font-mono resize-none focus:outline-none focus:border-zinc-600"
        />
        <TagSelector
          available={availableTags}
          selected={form.tags}
          onChange={(tags) => set("tags", tags)}
        />
        <div className="flex gap-2 flex-wrap">
          <select
            value={form.type}
            onChange={(e) => set("type", e.target.value as NoteType)}
            className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none font-mono"
          >
            {PARA_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            value={form.status ?? ""}
            onChange={(e) => set("status", (e.target.value as NoteStatus) || null)}
            className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none font-mono"
          >
            <option value="">No status</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => set("dueDate", e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none font-mono"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={saveEdit}
            disabled={saving}
            className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/40 rounded text-cyan-400 text-xs font-mono hover:bg-cyan-500/20 transition-all disabled:opacity-50"
          >
            {saving ? "saving..." : "save"}
          </button>
          <button
            onClick={() => setEditing(false)}
            className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-zinc-400 text-xs font-mono hover:border-zinc-500 transition-colors"
          >
            cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group border border-zinc-800 rounded-lg p-4 bg-zinc-900/50 hover:border-zinc-700 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          {note.title && (
            <h3 className="text-sm font-mono text-zinc-100 leading-snug">{note.title}</h3>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => setEditing(true)}
            className="p-1 text-zinc-600 hover:text-zinc-300 transition-colors text-xs font-mono"
          >
            edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-1 text-zinc-700 hover:text-red-400 transition-colors text-xs font-mono"
          >
            {deleting ? "..." : "del"}
          </button>
        </div>
      </div>

      {/* Content */}
      {note.content && (
        <p className="text-xs text-zinc-400 font-mono leading-relaxed whitespace-pre-wrap mb-3 line-clamp-4">
          {note.content}
        </p>
      )}

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-500 border border-zinc-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${TYPE_COLORS[note.type]}`}>
          {note.type}
        </span>
        {note.status && (
          <span className={`text-[10px] font-mono ${STATUS_COLORS[note.status]}`}>
            ● {note.status}
          </span>
        )}
        <span className="text-[10px] font-mono text-zinc-700 ml-auto">{dateStr}</span>
        {note.dueDate && (
          <span className="text-[10px] font-mono text-amber-600">
            due {new Date(note.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        )}
      </div>
    </div>
  );
}
