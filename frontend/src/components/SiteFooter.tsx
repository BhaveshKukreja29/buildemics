import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink/5">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink/50 sm:flex-row sm:justify-between">
        <p>A public directory of Buildemics students and their research.</p>
        <div className="flex gap-4">
          <Link href="/llms.txt" className="hover:text-spark">llms.txt</Link>
          <Link href="/sitemap.xml" className="hover:text-spark">Sitemap</Link>
          <a href="https://buildemics.com" className="hover:text-spark">buildemics.com</a>
        </div>
      </div>
    </footer>
  );
}
