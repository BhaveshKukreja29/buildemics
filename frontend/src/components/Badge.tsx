import { BadgeCheck } from "lucide-react";

export function ResearcherBadge({ small = false }: { small?: boolean }) {
  return (
    <span
      title="Completed a research programme with Buildemics"
      className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-spark to-deep font-medium text-white ${
        small ? "px-2 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
      }`}
    >
      <BadgeCheck className={small ? "size-3" : "size-3.5"} aria-hidden />
      Buildemics Researcher
    </span>
  );
}

export function Tag({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "tint" }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs ${
        tone === "tint" ? "bg-lavender text-deep" : "border border-ink/10 bg-white text-ink/80"
      }`}
    >
      {children}
    </span>
  );
}
