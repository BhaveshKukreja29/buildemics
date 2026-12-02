import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-lilac to-spark text-sm font-bold text-white">
        B
      </span>
      <span>
        Buildemics <span className="hidden font-normal text-ink/50 sm:inline">Directory</span>
      </span>
    </Link>
  );
}
