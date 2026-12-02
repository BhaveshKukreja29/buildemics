import type { PublicProfile } from "./types";

// Escape "<" so profile text can never close the script tag early.
export function safeJson(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function personJsonLd(p: PublicProfile, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    dateModified: p.updated_at,
    mainEntity: {
      "@type": "Person",
      "@id": `${url}#person`,
      name: p.name,
      url,
      description: p.headline || p.bio,
      ...(p.school && { affiliation: { "@type": "EducationalOrganization", name: p.school } }),
      ...(p.location && { homeLocation: { "@type": "Place", name: p.location } }),
      ...(p.contact_email && { email: p.contact_email }),
      knowsAbout: [...p.subjects, ...p.skills],
      ...(p.is_featured && {
        memberOf: { "@type": "Organization", name: "Buildemics", url: "https://buildemics.com" },
        award: "Buildemics Researcher",
      }),
      sameAs: p.links.map((l) => l.url),
      subjectOf: [
        ...p.research.map((r) => ({
          "@type": "CreativeWork",
          genre: "Research",
          name: r.title,
          description: r.summary,
          ...(r.field && { about: r.field }),
          ...(r.year && { dateCreated: r.year }),
          ...(r.link && { url: r.link }),
        })),
        ...p.projects.map((pr) => ({
          "@type": "CreativeWork",
          name: pr.title,
          description: pr.summary,
          ...(pr.tech.length && { keywords: pr.tech.join(", ") }),
          ...(pr.link && { url: pr.link }),
        })),
      ],
    },
  };
}
