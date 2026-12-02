"use client";

import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { type Query, toSearch } from "@/lib/query";
import type { DirectoryPage, Filters } from "@/lib/types";
import { backendReady } from "@/lib/wake";
import ProfileCardView from "./ProfileCardView";

type Props = { initialQuery: Query; initialPage: DirectoryPage | null; initialFilters: Filters | null };

export default function Directory({ initialQuery, initialPage, initialFilters }: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [text, setText] = useState(initialQuery.q);
  const [page, setPage] = useState(initialPage);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(!initialPage);
  const [error, setError] = useState("");
  const firstRun = useRef(Boolean(initialPage));
  const requestId = useRef(0);

  const load = useCallback(async (next: Query) => {
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      await backendReady();
      const data = await api<DirectoryPage>(`/profiles?${toSearch(next)}`);
      if (id === requestId.current) setPage(data);
    } catch {
      if (id === requestId.current) setError("Could not load the directory. Please refresh.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!filters) backendReady().then(() => api<Filters>("/directory/filters").then(setFilters, () => {}));
  }, [filters]);

  useEffect(() => {
    const search = toSearch(query);
    window.history.replaceState(null, "", search ? `/?${search}` : "/");
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    load(query);
  }, [query, load]);

  // Debounce typing so we search once the student pauses.
  useEffect(() => {
    const t = setTimeout(() => setQuery((q) => (q.q === text.trim() ? q : { ...q, q: text.trim() })), 350);
    return () => clearTimeout(t);
  }, [text]);

  async function loadMore() {
    if (!page) return;
    const more = await api<DirectoryPage>(`/profiles?${toSearch(query, page.items.length)}`);
    setPage({ total: more.total, items: [...page.items, ...more.items] });
  }

  const set = (patch: Partial<Query>) => setQuery((q) => ({ ...q, ...patch }));
  const toggle = (key: "skill" | "subject" | "grade", value: string) =>
    set({ [key]: query[key] === value ? "" : value });
  const hasFilters = query.skill || query.subject || query.grade || query.featured || query.q;

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink/40" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='Try "students who did climate research"'
          aria-label="Search students"
          className="h-14 w-full rounded-2xl border border-ink/10 bg-white pr-12 pl-12 text-base shadow-sm transition-shadow outline-none placeholder:text-ink/40 focus:border-spark/40 focus:shadow-lg focus:shadow-spark/10"
        />
        {text && (
          <button
            onClick={() => setText("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-ink/40 hover:bg-lavender hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Chip active={query.featured} onClick={() => set({ featured: !query.featured })}>
            ★ Buildemics Researchers
          </Chip>
          {filters?.subjects.map((s) => (
            <Chip key={s} active={query.subject === s} onClick={() => toggle("subject", s)}>
              {s}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select label="Skill" value={query.skill} options={filters?.skills ?? []} onChange={(v) => set({ skill: v })} />
          <Select label="Grade" value={query.grade} options={filters?.grades ?? []} onChange={(v) => set({ grade: v })} />
          {hasFilters && (
            <button
              onClick={() => {
                setText("");
                setQuery({ q: "", skill: "", subject: "", grade: "", featured: false });
              }}
              className="px-2 text-sm text-spark hover:underline"
            >
              Clear all
            </button>
          )}
          <span className="ml-auto text-sm text-ink/50" aria-live="polite">
            {page && !loading && `${page.total} ${page.total === 1 ? "student" : "students"}`}
          </span>
        </div>
      </div>

      <div className="mt-6">
        {error ? (
          <p className="py-16 text-center text-ink/60">{error}</p>
        ) : !page ? (
          <SkeletonGrid />
        ) : page.items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/10 py-16 text-center">
            <p className="font-medium">No students match that yet.</p>
            <p className="mt-1 text-sm text-ink/50">Try a broader search or clear the filters.</p>
          </div>
        ) : (
          <div className={`transition-opacity duration-200 ${loading ? "opacity-50" : ""}`}>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {page.items.map((card, i) => (
                  <motion.li
                    key={card.slug}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProfileCardView card={card} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {page.items.length < page.total && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  className="rounded-xl border border-ink/10 bg-white px-5 py-2.5 text-sm font-medium hover:border-spark/30 hover:text-spark"
                >
                  Show more
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors duration-200 ${
        active ? "border-spark bg-spark text-white" : "border-ink/10 bg-white text-ink/70 hover:border-spark/30 hover:text-spark"
      }`}
    >
      {children}
    </button>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className={`h-9 rounded-xl border bg-white px-3 text-sm outline-none ${
        value ? "border-spark/40 text-spark" : "border-ink/10 text-ink/70"
      }`}
    >
      <option value="">Any {label.toLowerCase()}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function SkeletonGrid() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="h-48 animate-pulse rounded-2xl border border-ink/5 bg-white" />
      ))}
    </ul>
  );
}
