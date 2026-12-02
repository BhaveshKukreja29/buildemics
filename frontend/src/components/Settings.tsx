"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { HideableField, MyProfile, User } from "@/lib/types";
import { backendReady } from "@/lib/wake";
import ConsentCard from "./dashboard/ConsentCard";
import { Button, Card, ErrorText, inputClass, Toggle } from "./ui";
import { refreshPublicPages } from "@/app/actions";

const FIELDS: { key: HideableField; label: string }[] = [
  { key: "school", label: "School name" },
  { key: "grade", label: "Grade" },
  { key: "location", label: "City" },
  { key: "contact_email", label: "Contact email" },
  { key: "links", label: "Links (GitHub, portfolio and so on)" },
];

export default function Settings() {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    backendReady()
      .then(() => Promise.all([api<MyProfile>("/me/profile"), api<User>("/auth/me")]))
      .then(([p, u]) => {
        setProfile(p);
        setUser(u);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (!profile) return error ? <ErrorText>{error}</ErrorText> : <div className="h-96 animate-pulse rounded-3xl bg-white" />;

  async function run(key: string, fn: () => Promise<MyProfile>) {
    setBusy(key);
    setError("");
    try {
      setProfile(await fn());
      await refreshPublicPages();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(null);
    }
  }

  const togglePrivacy = (field: HideableField, show: boolean) => {
    const hidden = show ? profile.hidden_fields.filter((f) => f !== field) : [...profile.hidden_fields, field];
    run(field, () => api<MyProfile>("/me/privacy", { method: "PUT", body: JSON.stringify({ hidden_fields: hidden }) }));
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-ink/60">Changes here save straight away and apply to your public page.</p>
      </div>

      <ConsentCard profile={profile} onChange={setProfile} />

      <Card>
        <h2 className="font-semibold">What people can see</h2>
        <p className="mt-1 text-sm text-ink/60">Turn off anything you want to keep private. Your name, headline and work are always shown.</p>
        <ul className="mt-4 divide-y divide-ink/5">
          {FIELDS.map(({ key, label }) => (
            <li key={key} className="flex items-center justify-between gap-4 py-3">
              <span className="text-sm">{label}</span>
              <Toggle
                label={`Show ${label}`}
                checked={!profile.hidden_fields.includes(key)}
                disabled={busy === key}
                onChange={(show) => togglePrivacy(key, show)}
              />
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Directory listing</h2>
          <p className="mt-1 text-sm text-ink/60">
            {profile.published ? "Your card is published." : "Your card is not published."}
          </p>
        </div>
        {profile.published && (
          <Button
            variant="secondary"
            loading={busy === "publish"}
            onClick={() => run("publish", () => api<MyProfile>("/me/publish", { method: "PUT", body: JSON.stringify({ value: false }) }))}
          >
            Unpublish
          </Button>
        )}
      </Card>

      <ErrorText>{error}</ErrorText>

      <DeleteAccount email={user?.email ?? ""} />
    </div>
  );
}

function DeleteAccount({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function remove() {
    setLoading(true);
    await api("/me", { method: "DELETE" });
    router.push("/");
    router.refresh();
  }

  return (
    <Card className="border-red-100">
      <h2 className="font-semibold">Delete account</h2>
      <p className="mt-1 text-sm text-ink/60">
        This removes your account, profile and the text we saved from your uploads. It cannot be undone.
      </p>
      {!open ? (
        <Button variant="secondary" className="mt-4" onClick={() => setOpen(true)}>
          Delete my account
        </Button>
      ) : (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={`Type ${email} to confirm`}
            aria-label="Type your email to confirm"
            className={inputClass}
          />
          <Button variant="danger" loading={loading} disabled={confirm.trim().toLowerCase() !== email} onClick={remove}>
            Delete forever
          </Button>
        </div>
      )}
    </Card>
  );
}
