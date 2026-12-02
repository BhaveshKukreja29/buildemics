import type { Metadata } from "next";
import Settings from "@/components/Settings";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8">
      <Settings />
    </div>
  );
}
