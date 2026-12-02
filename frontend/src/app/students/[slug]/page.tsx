import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FlaskConical, Mail, MapPin, Wrench } from "lucide-react";
import Avatar from "@/components/Avatar";
import { ResearcherBadge, Tag } from "@/components/Badge";
import ShareButton from "@/components/ShareButton";
import { personJsonLd, safeJson } from "@/lib/jsonld";
import { getProfile, SITE_URL } from "@/lib/server";

export async function generateMetadata({ params }: PageProps<"/students/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) return { title: "Student not found" };
  const description = profile.headline || profile.bio.slice(0, 160);
  return {
    title: profile.name,
    description,
    alternates: { canonical: `/students/${slug}`, types: { "text/markdown": `/students/${slug}.md` } },
    openGraph: { type: "profile", title: profile.name, description, url: `/students/${slug}` },
  };
}

export default async function StudentPage({ params }: PageProps<"/students/[slug]">) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) notFound();

  const url = `${SITE_URL}/students/${slug}`;
  const meta = [profile.grade, profile.school].filter(Boolean).join(" · ");

  return (
    <article className="mx-auto max-w-5xl px-4 pt-8">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-spark">
        <ArrowLeft className="size-4" /> All students
      </Link>

      <header className="animate-rise mt-6 rounded-3xl border border-ink/5 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Avatar name={profile.name} size="lg" />
          <div className="min-w-0 flex-1">
            {profile.is_featured && <ResearcherBadge />}
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{profile.name}</h1>
            {profile.headline && <p className="mt-1.5 text-lg text-ink/70">{profile.headline}</p>}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/50">
              {meta && <span>{meta}</span>}
              {profile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" /> {profile.location}
                </span>
              )}
            </div>
          </div>
          <ShareButton title={`${profile.name} on Buildemics`} url={url} />
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-6">
          {profile.bio && (
            <Section title="About" delay={60}>
              <p className="leading-relaxed text-ink/80">{profile.bio}</p>
            </Section>
          )}

          {profile.research.length > 0 && (
            <Section title="Research" icon={<FlaskConical className="size-4" />} delay={120}>
              <ul className="flex flex-col gap-5">
                {profile.research.map((r, i) => (
                  <li key={i} className="border-l-2 border-lilac pl-4">
                    <h3 className="font-medium">
                      <MaybeLink href={r.link}>{r.title}</MaybeLink>
                    </h3>
                    <p className="mt-0.5 text-xs text-ink/50">{[r.field, r.year].filter(Boolean).join(" · ")}</p>
                    {r.summary && <p className="mt-2 text-sm leading-relaxed text-ink/75">{r.summary}</p>}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {profile.projects.length > 0 && (
            <Section title="Projects" icon={<Wrench className="size-4" />} delay={180}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {profile.projects.map((p, i) => (
                  <li key={i} className="rounded-2xl bg-lavender/60 p-4">
                    <h3 className="font-medium">
                      <MaybeLink href={p.link}>{p.title}</MaybeLink>
                    </h3>
                    {p.summary && <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{p.summary}</p>}
                    {p.tech.length > 0 && <p className="mt-2 text-xs text-deep/70">{p.tech.join(" · ")}</p>}
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        <aside className="flex flex-col gap-6">
          {profile.skills.length > 0 && (
            <Section title="Skills" delay={100}>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((s) => (
                  <Link key={s} href={`/?skill=${encodeURIComponent(s)}`}>
                    <Tag>{s}</Tag>
                  </Link>
                ))}
              </div>
            </Section>
          )}
          {profile.subjects.length > 0 && (
            <Section title="Subjects" delay={140}>
              <div className="flex flex-wrap gap-1.5">
                {profile.subjects.map((s) => (
                  <Link key={s} href={`/?subject=${encodeURIComponent(s)}`}>
                    <Tag tone="tint">{s}</Tag>
                  </Link>
                ))}
              </div>
            </Section>
          )}
          {(profile.links.length > 0 || profile.contact_email) && (
            <Section title="Links" delay={180}>
              <ul className="flex flex-col gap-2 text-sm">
                {profile.links.map((l) => (
                  <li key={l.url}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1.5 text-spark hover:underline"
                    >
                      <ExternalLink className="size-3.5" /> {l.label}
                    </a>
                  </li>
                ))}
                {profile.contact_email && (
                  <li>
                    <a href={`mailto:${profile.contact_email}`} className="inline-flex items-center gap-1.5 text-spark hover:underline">
                      <Mail className="size-3.5" /> {profile.contact_email}
                    </a>
                  </li>
                )}
              </ul>
            </Section>
          )}
          <p className="text-xs text-ink/40">
            Updated {new Date(profile.updated_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })} ·{" "}
            <a href={`/students/${slug}.md`} className="hover:text-spark">Plain text version</a>
          </p>
        </aside>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(personJsonLd(profile, url)) }} />
    </article>
  );
}

function Section({
  title,
  icon,
  delay,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <section className="animate-rise rounded-3xl border border-ink/5 bg-white p-6" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-ink/50 uppercase">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function MaybeLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (!href) return <>{children}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-spark hover:underline">
      {children}
    </a>
  );
}
