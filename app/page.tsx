"use client";

import { useState, useEffect, useCallback } from "react";
import { Note, DEFAULT_TAGS } from "@/lib/types";
import QuickCapture from "@/components/QuickCapture";
import DatabaseView from "@/components/DatabaseView";

type Tab = "capture" | "database";

export default function Home() {
  const [tab, setTab] = useState<Tab>("capture");
  const [notes, setNotes] = useState<Note[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>(DEFAULT_TAGS);
  const [loading, setLoading] = useState(true);

  const loadNotes = useCallback(async () => {
    const res = await fetch("/api/notes");
    if (res.ok) {
      const data = await res.json();
      setNotes(data);
    }
    setLoading(false);
  }, []);

  const loadTags = useCallback(async () => {
    const res = await fetch("/api/tags");
    if (res.ok) {
      const data = await res.json();
      setAvailableTags(data);
    }
  }, []);

  useEffect(() => {
    loadNotes();
    loadTags();
  }, [loadNotes, loadTags]);

  function handleSave(note: Note) {
    setNotes((prev) => [note, ...prev]);
    loadTags();
  }

  function handleUpdate(updated: Note) {
    setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    loadTags();
  }

  function handleDelete(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/90 backdrop-blur border-b border-zinc-900">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-cyan-400 font-mono text-lg font-bold tracking-tight">⌬ PARA</span>
            <span className="text-zinc-700 font-mono text-xs hidden sm:block">second brain</span>
          </div>

          {/* Tabs */}
          <nav className="flex gap-1">
            {(["capture", "database"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded text-xs font-mono transition-colors ${
                  tab === t
                    ? "bg-zinc-800 text-zinc-100 border border-zinc-700"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {t === "capture" ? "/ capture" : "/ database"}
              </button>
            ))}
          </nav>

          {/* Note count */}
          <div className="text-zinc-700 text-xs font-mono hidden sm:block">
            {notes.length} {notes.length === 1 ? "entry" : "entries"}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6 pb-24 sm:pb-6">
        {tab === "capture" ? (
          <div className="max-w-2xl mx-auto">
            <div className="mb-6">
              <h1 className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-1">
                Quick Capture
              </h1>
              <p className="text-zinc-700 text-xs font-mono">
                dump it now, organize later — enter to save
              </p>
            </div>
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
              <QuickCapture
                onSave={(note) => {
                  handleSave(note);
                  setTab("database");
                }}
                availableTags={availableTags}
              />
            </div>

            {/* Recent entries */}
            {notes.length > 0 && (
              <div className="mt-8">
                <h2 className="text-zinc-600 text-xs font-mono uppercase tracking-widest mb-3">
                  Recent
                </h2>
                <div className="space-y-2">
                  {notes.slice(0, 5).map((note) => (
                    <button
                      key={note.id}
                      onClick={() => setTab("database")}
                      className="w-full text-left px-3 py-2 rounded bg-zinc-900/40 border border-zinc-900 hover:border-zinc-800 transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-zinc-400 text-xs font-mono truncate group-hover:text-zinc-300 transition-colors">
                          {note.title || note.content.slice(0, 60) || "—"}
                        </span>
                        <span className="text-zinc-700 text-[10px] font-mono shrink-0">
                          {note.type}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                {notes.length > 5 && (
                  <button
                    onClick={() => setTab("database")}
                    className="mt-2 text-zinc-600 text-xs font-mono hover:text-zinc-400 transition-colors"
                  >
                    + {notes.length - 5} more →
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h1 className="text-zinc-500 text-xs font-mono uppercase tracking-widest">
                Database
              </h1>
              <button
                onClick={() => setTab("capture")}
                className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded text-cyan-500 text-xs font-mono hover:bg-cyan-500/20 transition-all"
              >
                + new entry
              </button>
            </div>
            {loading ? (
              <div className="text-center py-12 text-zinc-700 font-mono text-sm">
                loading...
              </div>
            ) : (
              <DatabaseView
                notes={notes}
                availableTags={availableTags}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            )}
          </div>
        )}
      </main>

      {/* Mobile bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 sm:hidden bg-zinc-950/95 backdrop-blur border-t border-zinc-900 px-4 py-3 flex gap-2">
        {(["capture", "database"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded text-xs font-mono transition-colors ${
              tab === t
                ? "bg-zinc-800 text-zinc-100 border border-zinc-700"
                : "text-zinc-600 hover:text-zinc-400"
            }`}
          >
            {t === "capture" ? "/ capture" : "/ database"}
          </button>
        ))}
      </div>
    </div>
  );
}
