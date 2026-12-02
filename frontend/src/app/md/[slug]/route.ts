import { profileMarkdown, textResponse } from "@/lib/markdown";
import { getProfile, SITE_URL } from "@/lib/server";

// Served at /students/<slug>.md through a rewrite in next.config.ts.
export async function GET(_req: Request, { params }: RouteContext<"/md/[slug]">) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) return new Response("Not found", { status: 404 });
  const url = `${SITE_URL}/students/${slug}`;
  const res = textResponse(profileMarkdown(profile, url), "text/markdown");
  res.headers.set("Link", `<${url}>; rel="canonical"`);
  return res;
}
