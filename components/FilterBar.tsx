"use client";

import { NoteType, PARA_TYPES } from "@/lib/types";

interface Props {
  search: string;
  onSearch: (v: string) => void;
  activeType: NoteType | "";
  onType: (v: NoteType | "") => void;
  activeTags: string[];
  onTags: (v: string[]) => void;
  availableTags: string[];
  total: number;
}

export default function FilterBar({
  search, onSearch,
  activeType, onType,
  activeTags, onTags,
  availableTags,
  total,
}: Props) {
  function toggleTag(tag: string) {
    if (activeTags.includes(tag)) {
      onTags(activeTags.filter((t) => t !== tag));
    } else {
      onTags([...activeTags, tag]);
    }
  }

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 text-xs font-mono">⌕</span>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="search notes..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-4 py-2.5 text-sm text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 font-mono"
        />
        {search && (
          <button
            onClick={() => onSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 text-xs font-mono"
          >
            ✕
          </button>
        )}
      </div>

      {/* Type filter */}
      <div className="flex gap-1.5 flex-wrap">
        <button
          onClick={() => onType("")}
          className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
            activeType === ""
              ? "bg-zinc-700 text-zinc-100 border border-zinc-600"
              : "bg-zinc-900 text-zinc-500 border border-zinc-800 hover:border-zinc-700"
          }`}
        >
          All <span className="text-zinc-600">({total})</span>
        </button>
        {PARA_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => onType(activeType === t ? "" : t)}
            className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
              activeType === t
                ? "bg-zinc-700 text-zinc-100 border border-zinc-600"
                : "bg-zinc-900 text-zinc-500 border border-zinc-800 hover:border-zinc-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tag filter */}
      {availableTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {availableTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`px-2.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                activeTags.includes(tag)
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/60"
                  : "bg-zinc-900 text-zinc-600 border border-zinc-800 hover:border-zinc-700"
              }`}
            >
              {tag}
            </button>
          ))}
          {activeTags.length > 0 && (
            <button
              onClick={() => onTags([])}
              className="px-2.5 py-0.5 rounded text-[10px] font-mono text-zinc-600 border border-zinc-800 hover:text-zinc-400 transition-colors"
            >
              clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
