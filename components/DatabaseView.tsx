"use client";

import { useState, useEffect, useCallback } from "react";
import { Note, NoteType } from "@/lib/types";
import NoteCard from "./NoteCard";
import FilterBar from "./FilterBar";

interface Props {
  notes: Note[];
  availableTags: string[];
  onUpdate: (updated: Note) => void;
  onDelete: (id: string) => void;
}

export default function DatabaseView({ notes, availableTags, onUpdate, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState<NoteType | "">("");
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [filtered, setFiltered] = useState<Note[]>(notes);

  const applyFilters = useCallback(() => {
    let result = [...notes];
    if (activeType) result = result.filter((n) => n.type === activeType);
    if (activeTags.length > 0) {
      result = result.filter((n) => activeTags.every((t) => n.tags.includes(t)));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    setFiltered(result);
  }, [notes, search, activeType, activeTags]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Collect tags that actually exist in the current notes
  const existingTags = Array.from(
    new Set(notes.flatMap((n) => n.tags))
  ).sort();

  return (
    <div className="space-y-4">
      <FilterBar
        search={search}
        onSearch={setSearch}
        activeType={activeType}
        onType={setActiveType}
        activeTags={activeTags}
        onTags={setActiveTags}
        availableTags={existingTags}
        total={notes.length}
      />

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-zinc-700 font-mono text-sm">
          {notes.length === 0
            ? "no entries yet — start capturing above"
            : "no results match your filters"}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              availableTags={availableTags}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
