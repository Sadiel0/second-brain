"use client";

import { useState } from "react";

interface Props {
  available: string[];
  selected: string[];
  onChange: (tags: string[]) => void;
}

export default function TagSelector({ available, selected, onChange }: Props) {
  const [custom, setCustom] = useState("");

  function toggle(tag: string) {
    if (selected.includes(tag)) {
      onChange(selected.filter((t) => t !== tag));
    } else {
      onChange([...selected, tag]);
    }
  }

  function addCustom() {
    const t = custom.trim();
    if (t && !selected.includes(t)) {
      onChange([...selected, t]);
    }
    setCustom("");
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {available.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => toggle(tag)}
            className={`px-2.5 py-0.5 rounded text-xs font-mono transition-colors ${
              selected.includes(tag)
                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/60"
                : "bg-zinc-800 text-zinc-400 border border-zinc-700 hover:border-zinc-500"
            }`}
          >
            {tag}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())}
          placeholder="custom tag..."
          className="flex-1 bg-zinc-800 border border-zinc-700 rounded px-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-cyan-500/60"
        />
        <button
          type="button"
          onClick={addCustom}
          className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-xs text-zinc-400 hover:border-zinc-500 transition-colors"
        >
          + Add
        </button>
      </div>
    </div>
  );
}
