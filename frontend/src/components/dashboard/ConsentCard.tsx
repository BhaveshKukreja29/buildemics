"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import type { MyProfile } from "@/lib/types";
import { Card, ErrorText, Toggle } from "../ui";
import { refreshPublicPages } from "@/app/actions";

export default function ConsentCard({ profile, onChange }: { profile: MyProfile; onChange: (p: MyProfile) => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function toggle(value: boolean) {
    setSaving(true);
    setError("");
    try {
      onChange(await api<MyProfile>("/me/consent", { method: "PUT", body: JSON.stringify({ value }) }));
      await refreshPublicPages();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update consent");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className={profile.consent ? "border-spark/20" : ""}>
      <div className="flex items-start gap-4">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-lavender text-spark">
          <ShieldCheck className="size-5" />
        </div>
        <div className="flex-1">
          <p className="font-medium">Show my profile in the Buildemics public directory</p>
          <p className="mt-1 text-sm text-ink/60">
            Nothing is public without this. You can turn it off any time and your profile disappears from the
            directory straight away.
          </p>
        </div>
        <Toggle checked={profile.consent} onChange={toggle} disabled={saving} label="Directory consent" />
      </div>
      <div className="mt-3 empty:hidden">
        <ErrorText>{error}</ErrorText>
      </div>
    </Card>
  );
}
