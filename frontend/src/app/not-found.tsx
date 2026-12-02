import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 pt-24 text-center">
      <p className="text-sm font-medium text-spark">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-ink/60">The profile may be private or no longer published.</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-spark px-5 py-2.5 text-sm font-medium text-white hover:bg-deep">
        Browse all students
      </Link>
    </div>
  );
}
