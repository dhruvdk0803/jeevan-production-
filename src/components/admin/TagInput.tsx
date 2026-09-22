"use client";

import { useState } from "react";
import { X } from "@phosphor-icons/react";
import { cx } from "./ui";

/** Chip input: Enter or comma adds, Backspace on empty removes the last chip. */
export function TagInput({
  id,
  value,
  onChange,
  placeholder = "Type and press Enter",
  max = 20,
  describedBy,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  max?: number;
  describedBy?: string;
}) {
  const [draft, setDraft] = useState("");

  function add(raw: string) {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    const next = [...value];
    for (const p of parts) {
      if (next.length >= max) break;
      if (!next.some((t) => t.toLowerCase() === p.toLowerCase())) next.push(p);
    }
    onChange(next);
    setDraft("");
  }

  return (
    <div
      className="flex min-h-[46px] flex-wrap items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-2 py-1.5 transition-colors hover:border-charcoal/25 focus-within:border-terracotta focus-within:ring-2 focus-within:ring-terracotta/20"
      onClick={(e) => {
        if (e.target === e.currentTarget) document.getElementById(id)?.focus();
      }}
    >
      <ul className="contents" aria-label="Selected">
        {value.map((tag) => (
          <li
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-charcoal/[0.07] py-1 pl-3 pr-1 text-[13px] text-charcoal"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              aria-label={`Remove ${tag}`}
              className="rounded-full p-1 text-charcoal/50 hover:bg-charcoal/10 hover:text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              <X size={11} weight="bold" />
            </button>
          </li>
        ))}
      </ul>
      <input
        id={id}
        value={draft}
        aria-describedby={describedBy}
        onChange={(e) => {
          const v = e.target.value;
          if (v.includes(",")) add(v);
          else setDraft(v);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => add(draft)}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text");
          if (text.includes(",")) {
            e.preventDefault();
            add(text);
          }
        }}
        disabled={value.length >= max}
        placeholder={value.length >= max ? `Limit of ${max} reached` : value.length ? "" : placeholder}
        className={cx(
          "min-w-[8rem] flex-1 bg-transparent px-1.5 py-1 text-[14.5px] text-charcoal placeholder:text-charcoal/35 focus:outline-none"
        )}
      />
    </div>
  );
}
