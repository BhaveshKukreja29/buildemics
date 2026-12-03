import "server-only";
import type { DirectoryPage, Filters, PublicProfile } from "./types";

export const API_URL = process.env.API_URL ?? "http://localhost:8000";
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

type Options = { revalidate?: number | false; timeoutMs?: number };

// Server-side fetch to the backend. Returns null instead of throwing so pages can fall back.
async function get<T>(path: string, { revalidate = 60, timeoutMs = 45000 }: Options = {}): Promise<T | null> {
  // No backend during `next build`. Pages that need data fill in on the first real request.
  if (process.env.NEXT_PHASE === "phase-production-build") return null;
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...(revalidate === false ? { cache: "no-store" as const } : { next: { revalidate, tags: ["profiles"] } }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const getProfile = (slug: string) =>
  get<PublicProfile>(`/profiles/${encodeURIComponent(slug)}`, { revalidate: false });

export const getAllProfiles = () => get<PublicProfile[]>("/directory/export", { revalidate: false });

export const getDirectory = (query: string, timeoutMs: number) =>
  get<DirectoryPage>(`/profiles?${query}`, { revalidate: false, timeoutMs });

export const getFilters = (timeoutMs: number) => get<Filters>("/directory/filters", { revalidate: 60, timeoutMs });
export async function profileExists(slug: string) {
  return (await getProfile(slug)) !== null;
}
