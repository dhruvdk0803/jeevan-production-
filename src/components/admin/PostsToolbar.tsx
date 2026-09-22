"use client";

import Form from "next/form";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { cx, inputClass } from "./ui";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Drafts" },
];

export function PostsToolbar({ q, status }: { q: string; status: string }) {
  return (
    <Form action="/admin/posts" className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <label htmlFor="posts-q" className="sr-only">
          Search by title
        </label>
        <MagnifyingGlass
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40"
        />
        <input
          id="posts-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search by title…"
          className={cx(inputClass, "pl-10")}
        />
      </div>
      <div className="flex items-center gap-3">
        <label htmlFor="posts-status" className="sr-only">
          Filter by status
        </label>
        <select
          id="posts-status"
          name="status"
          defaultValue={status}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          className={cx(inputClass, "w-auto pr-8")}
        >
          {FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg border border-charcoal/15 bg-white px-4 py-2.5 text-[13px] font-medium hover:border-charcoal/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
        >
          Search
        </button>
      </div>
    </Form>
  );
}
