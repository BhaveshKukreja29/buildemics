import type { Metadata } from "next";
import Dashboard from "@/components/dashboard/Dashboard";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <Dashboard />
    </div>
  );
}
