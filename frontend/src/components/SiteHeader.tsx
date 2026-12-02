"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import Logo from "./Logo";

export default function SiteHeader() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    api<User>("/auth/me").then(setUser, () => setUser(null));
  }, [pathname]);

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={`rounded-lg px-2 py-1.5 text-sm whitespace-nowrap transition-colors hover:bg-lavender sm:px-3 ${
        pathname.startsWith(href) ? "text-spark" : "text-ink/70"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-chalk/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4">
        <Logo />
        <nav className="flex items-center gap-0.5 sm:gap-1">
          {user === undefined ? null : user ? (
            <>
              {link("/dashboard", "My profile")}
              {link("/settings", "Settings")}
              {user.is_admin && link("/admin", "Admin")}
              <button onClick={logout} className="rounded-lg px-2 py-1.5 text-sm whitespace-nowrap text-ink/70 hover:bg-lavender sm:px-3">
                Log out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-spark px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-deep"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
