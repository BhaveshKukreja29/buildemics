const GRADIENTS = [
  "from-lilac to-spark",
  "from-spark to-deep",
  "from-[#c4b5fd] to-[#7c3aed]",
  "from-lilac to-deep",
];

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export default function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const gradient = GRADIENTS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % GRADIENTS.length];
  const dims = size === "lg" ? "size-20 text-2xl rounded-2xl" : "size-11 text-sm rounded-xl";
  return (
    <div className={`grid shrink-0 place-items-center bg-gradient-to-br font-semibold text-white ${gradient} ${dims}`}>
      {initials(name) || "?"}
    </div>
  );
}
