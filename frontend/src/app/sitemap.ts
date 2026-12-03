import type { MetadataRoute } from "next";
import { getAllProfiles, SITE_URL } from "@/lib/server";

// Always built from live data so unpublished profiles drop out straight away.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const profiles = (await getAllProfiles()) ?? [];
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    ...profiles.map((p) => ({
      url: `${SITE_URL}/students/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: "weekly" as const,
      priority: p.is_featured ? 0.9 : 0.7,
    })),
  ];
}
