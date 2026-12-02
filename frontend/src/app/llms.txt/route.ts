import { textResponse } from "@/lib/markdown";
import { getAllProfiles, SITE_URL } from "@/lib/server";

export async function GET() {
  const profiles = (await getAllProfiles()) ?? [];
  const entry = (p: { name: string; slug: string; headline: string }) =>
    `- [${p.name}](${SITE_URL}/students/${p.slug}.md): ${p.headline}`;
  const featured = profiles.filter((p) => p.is_featured);
  const others = profiles.filter((p) => !p.is_featured);

  const body = [
    "# Buildemics Student Directory",
    "",
    "> A public directory of school students who do research and build projects. Buildemics pairs school students with PhD mentors for real research projects. Every profile is published with the student's consent.",
    "",
    `Each profile has an HTML page at ${SITE_URL}/students/<slug> with schema.org Person data, and a markdown version at ${SITE_URL}/students/<slug>.md. All profiles in one file: ${SITE_URL}/llms-full.txt`,
    "",
    "Students marked Buildemics Researcher completed a research programme with a PhD mentor at Buildemics.",
    "",
    "## Buildemics Researchers",
    "",
    ...(featured.length ? featured.map(entry) : ["- None yet"]),
    "",
    "## Other students",
    "",
    ...(others.length ? others.map(entry) : ["- None yet"]),
    "",
    "## Optional",
    "",
    `- [Search the directory](${SITE_URL}/?q=climate): add ?q=, ?skill=, ?subject= or ?grade= to the home page URL`,
    "- [Buildemics](https://buildemics.com): research programmes for school students",
    "",
  ].join("\n");
  return textResponse(body);
}
