import type { PublicProfile } from "./types";

// Plain markdown version of a profile, easy for LLMs and AI search to read and quote.
export function profileMarkdown(p: PublicProfile, url: string) {
  const lines = [`# ${p.name}`, ""];
  if (p.headline) lines.push(`> ${p.headline}`, "");
  if (p.is_featured) lines.push("Buildemics Researcher: completed a research programme with a PhD mentor at Buildemics.", "");

  const facts = [
    p.grade && `- Grade: ${p.grade}`,
    p.school && `- School: ${p.school}`,
    p.location && `- Location: ${p.location}`,
    p.subjects.length && `- Subjects: ${p.subjects.join(", ")}`,
    p.skills.length && `- Skills: ${p.skills.join(", ")}`,
    `- Profile: ${url}`,
    `- Last updated: ${p.updated_at.slice(0, 10)}`,
  ].filter(Boolean);
  lines.push(...(facts as string[]), "");

  if (p.bio) lines.push("## About", "", p.bio, "");

  if (p.research.length) {
    lines.push("## Research", "");
    for (const r of p.research) {
      const meta = [r.field, r.year].filter(Boolean).join(", ");
      lines.push(`### ${r.title}${meta ? ` (${meta})` : ""}`, "");
      if (r.summary) lines.push(r.summary, "");
      if (r.link) lines.push(`Link: ${r.link}`, "");
    }
  }

  if (p.projects.length) {
    lines.push("## Projects", "");
    for (const pr of p.projects) {
      lines.push(`### ${pr.title}`, "");
      if (pr.summary) lines.push(pr.summary, "");
      if (pr.tech.length) lines.push(`Built with: ${pr.tech.join(", ")}`, "");
      if (pr.link) lines.push(`Link: ${pr.link}`, "");
    }
  }

  if (p.links.length || p.contact_email) {
    lines.push("## Links", "");
    for (const l of p.links) lines.push(`- [${l.label}](${l.url})`);
    if (p.contact_email) lines.push(`- Email: ${p.contact_email}`);
    lines.push("");
  }

  return lines.join("\n");
}

export const textResponse = (body: string, type = "text/plain") =>
  new Response(body, {
    headers: {
      "Content-Type": `${type}; charset=utf-8`,
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
