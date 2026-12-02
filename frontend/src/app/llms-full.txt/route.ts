import { profileMarkdown, textResponse } from "@/lib/markdown";
import { getAllProfiles, SITE_URL } from "@/lib/server";

export async function GET() {
  const profiles = (await getAllProfiles()) ?? [];
  const body = [
    "# Buildemics Student Directory: all profiles",
    "",
    "> Every public student profile in one file. Profiles marked Buildemics Researcher completed a research programme with a PhD mentor at Buildemics.",
    "",
    ...profiles.map((p) => profileMarkdown(p, `${SITE_URL}/students/${p.slug}`) + "\n---\n"),
  ].join("\n");
  return textResponse(body);
}
