"use client";

import { X } from "lucide-react";
import { useState } from "react";

export default function TagInput({
  value,
  onChange,
  placeholder,
  max = 30,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
  max?: number;
}) {
  const [text, setText] = useState("");

  function add(raw: string) {
    const tags = raw.split(",").map((t) => t.trim()).filter(Boolean);
    const next = [...value];
    for (const t of tags) {
      if (next.length < max && !next.some((x) => x.toLowerCase() === t.toLowerCase())) next.push(t);
    }
    onChange(next);
    setText("");
  }

  return (
    <div className="flex flex-wrap gap-1.5 rounded-xl border border-ink/10 bg-white p-2 focus-within:border-spark/50">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-lavender py-1 pr-1 pl-2.5 text-xs text-deep">
          {tag}
          <button
            type="button"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            aria-label={`Remove ${tag}`}
            className="rounded-full p-0.5 hover:bg-lilac/30"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(text);
          } else if (e.key === "Backspace" && !text && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => text && add(text)}
        placeholder={value.length ? "" : placeholder}
        className="min-w-24 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-ink/35"
      />
    </div>
  );
}
