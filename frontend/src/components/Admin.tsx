"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { backendReady } from "@/lib/wake";
import { Card, ErrorText, inputClass, Toggle } from "./ui";
import { refreshPublicPages } from "@/app/actions";

type Row = {
  id: number;
  email: string;
  name: string;
  slug: string | null;
  consent: boolean;
  published: boolean;
  is_featured: boolean;
};

export default function Admin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    backendReady()
      .then(() => api<Row[]>("/admin/profiles"))
      .then(setRows)
      .catch((e) => setError(e.message));
  }, []);

  async function feature(row: Row, value: boolean) {
    setRows((rs) => rs!.map((r) => (r.id === row.id ? { ...r, is_featured: value } : r)));
    try {
      await api(`/admin/profiles/${row.id}/featured`, { method: "PUT", body: JSON.stringify({ value }) });
      await refreshPublicPages();
    } catch (e) {
      setRows((rs) => rs!.map((r) => (r.id === row.id ? { ...r, is_featured: !value } : r)));
      setError(e instanceof Error ? e.message : "Could not update");
    }
  }

  const term = search.toLowerCase();
  const shown = rows?.filter((r) => r.name.toLowerCase().includes(term) || r.email.includes(term));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        <p className="mt-1 text-sm text-ink/60">
          Mark students who completed a Buildemics research programme. They get the Buildemics Researcher badge and
          show first in the directory.
        </p>
      </div>
      <ErrorText>{error}</ErrorText>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className={inputClass} />
      <Card className="p-0 sm:p-0">
        {!shown ? (
          <div className="h-60 animate-pulse" />
        ) : (
          <ul className="divide-y divide-ink/5">
            {shown.map((r) => (
              <li key={r.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {r.slug && r.published && r.consent ? (
                      <Link href={`/students/${r.slug}`} className="hover:text-spark">{r.name}</Link>
                    ) : (
                      r.name || <span className="text-ink/40">No name yet</span>
                    )}
                  </p>
                  <p className="truncate text-xs text-ink/50">
                    {r.email} · {r.consent && r.published ? "public" : r.published ? "consent off" : "draft"}
                  </p>
                </div>
                <span className="hidden text-xs text-ink/50 sm:inline">Researcher</span>
                <Toggle label={`Mark ${r.name} as Buildemics Researcher`} checked={r.is_featured} onChange={(v) => feature(r, v)} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
