import Link from "next/link";
import { ArrowUpRight, FlaskConical, Wrench } from "lucide-react";
import type { ProfileCard } from "@/lib/types";
import { ResearcherBadge, Tag } from "./Badge";
import Avatar from "./Avatar";

export default function ProfileCardView({ card }: { card: ProfileCard }) {
  const meta = [card.grade, card.school].filter(Boolean).join(" · ");
  return (
    <Link
      href={`/students/${card.slug}`}
      className={`group relative flex h-full flex-col rounded-2xl border bg-white p-5 transition-all duration-300 ease-smooth hover:-translate-y-1 hover:shadow-xl hover:shadow-deep/10 ${
        card.is_featured ? "border-lilac/60" : "border-ink/5"
      }`}
    >
      <div className="flex items-start gap-3">
        <Avatar name={card.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{card.name}</h3>
          {meta && <p className="truncate text-xs text-ink/50">{meta}</p>}
        </div>
        <ArrowUpRight className="size-4 text-ink/30 transition-all duration-300 ease-smooth group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-spark" />
      </div>

      {card.is_featured && (
        <div className="mt-3">
          <ResearcherBadge small />
        </div>
      )}

      <p className="mt-3 line-clamp-2 text-sm text-ink/75">{card.headline}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {card.skills.slice(0, 4).map((s) => (
          <Tag key={s}>{s}</Tag>
        ))}
      </div>

      <div className="mt-auto flex gap-4 pt-4 text-xs text-ink/50">
        {card.research_count > 0 && (
          <span className="flex items-center gap-1">
            <FlaskConical className="size-3.5" /> {card.research_count} research
          </span>
        )}
        {card.project_count > 0 && (
          <span className="flex items-center gap-1">
            <Wrench className="size-3.5" /> {card.project_count} {card.project_count === 1 ? "project" : "projects"}
          </span>
        )}
      </div>
    </Link>
  );
}
