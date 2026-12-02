import Directory from "@/components/Directory";
import { safeJson } from "@/lib/jsonld";
import { type Query, toSearch } from "@/lib/query";
import { getDirectory, getFilters, SITE_URL } from "@/lib/server";

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const query: Query = {
    q: first(params.q),
    skill: first(params.skill),
    subject: first(params.subject),
    grade: first(params.grade),
    featured: first(params.featured) === "true",
  };

  // Short timeout: if the backend is asleep we render the page now and let the browser load the cards.
  const [page, filters] = await Promise.all([getDirectory(toSearch(query), 3000), getFilters(3000)]);

  const jsonLd = page && {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Buildemics Student Directory",
    url: SITE_URL,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: page.total,
      itemListElement: page.items.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/students/${p.slug}`,
        name: p.name,
      })),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="relative pt-14 pb-8 sm:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-lilac/25 blur-3xl"
        />
        <p className="text-sm font-medium text-spark">Buildemics Student Directory</p>
        <h1 className="mt-3 max-w-2xl text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
          School students doing <span className="text-spark">real research</span>.
        </h1>
        <p className="mt-4 max-w-xl text-ink/65">
          Browse the research, projects and skills of students who work with PhD mentors at Buildemics. Students who
          finished a research programme with us are shown first.
        </p>
      </section>

      <Directory key={toSearch(query)} initialQuery={query} initialPage={page} initialFilters={filters} />

      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(jsonLd) }} />}
    </div>
  );
}
