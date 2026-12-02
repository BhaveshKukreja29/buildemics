"use client";

import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { MyProfile, ProfileCard, ProfileContent } from "@/lib/types";
import { backendReady } from "@/lib/wake";
import ProfileCardView from "../ProfileCardView";
import { Button, Card, ErrorText } from "../ui";
import ConsentCard from "./ConsentCard";
import ProfileEditor from "./ProfileEditor";
import UploadCard from "./UploadCard";
import { refreshPublicPages } from "@/app/actions";

const CONTENT_KEYS = [
  "name", "headline", "school", "grade", "location", "contact_email",
  "bio", "skills", "subjects", "research", "projects", "links",
] as const;

const pickContent = (p: ProfileContent): ProfileContent =>
  Object.fromEntries(CONTENT_KEYS.map((k) => [k, p[k]])) as ProfileContent;

export default function Dashboard() {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [draft, setDraft] = useState<ProfileContent | null>(null);
  const [dirty, setDirty] = useState(false);
  const [fromAi, setFromAi] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    backendReady()
      .then(() => api<MyProfile>("/me/profile"))
      .then((p) => {
        setProfile(p);
        setDraft(pickContent(p));
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!profile || !draft) {
    return error ? <ErrorText>{error}</ErrorText> : <div className="h-96 animate-pulse rounded-3xl bg-white" />;
  }

  const edit = (next: ProfileContent) => {
    setDraft(next);
    setDirty(true);
  };

  function applyAiDraft(next: ProfileContent) {
    edit(next);
    setFromAi(true);
    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const saved = await api<MyProfile>("/me/profile", {
        method: "PUT",
        body: JSON.stringify({ ...draft, hidden_fields: profile!.hidden_fields }),
      });
      setProfile(saved);
      await refreshPublicPages();
      setDraft(pickContent(saved));
      setDirty(false);
      setFromAi(false);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function setPublished(value: boolean) {
    if (dirty && !(await save())) return;
    setPublishing(true);
    setError("");
    try {
      setProfile(await api<MyProfile>("/me/publish", { method: "PUT", body: JSON.stringify({ value }) }));
      await refreshPublicPages();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update");
    } finally {
      setPublishing(false);
    }
  }

  const isPublic = profile.consent && profile.published && profile.slug;
  const hidden = new Set(profile.hidden_fields);
  const preview: ProfileCard = {
    slug: profile.slug ?? "preview",
    name: draft.name || "Your name",
    headline: draft.headline || "Your headline shows here",
    school: hidden.has("school") ? "" : draft.school,
    grade: hidden.has("grade") ? "" : draft.grade,
    skills: draft.skills.slice(0, 6),
    subjects: draft.subjects.slice(0, 3),
    is_featured: profile.is_featured,
    research_count: draft.research.length,
    project_count: draft.projects.length,
  };

  return (
    <div className="flex flex-col gap-5 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your profile</h1>
          <StatusLine profile={profile} />
        </div>
        {isPublic && (
          <Link
            href={`/students/${profile.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-spark hover:underline"
          >
            View public page <ExternalLink className="size-3.5" />
          </Link>
        )}
      </div>

      <Step n={1} title="Give consent">
        <ConsentCard profile={profile} onChange={setProfile} />
      </Step>

      <Step n={2} title="Upload">
        <UploadCard hasSource={profile.has_source} onDraft={applyAiDraft} />
      </Step>

      <Step n={3} title="Review and edit">
        <div ref={editorRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[1fr_320px]">
          <Card>
            <AnimatePresence>
              {fromAi && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 flex items-center gap-2 overflow-hidden rounded-xl bg-lavender px-3.5 py-2.5 text-sm text-deep"
                >
                  <Sparkles className="size-4 shrink-0" /> The AI filled this in. Check it over, fix anything wrong, then save.
                </motion.p>
              )}
            </AnimatePresence>
            <ProfileEditor value={draft} onChange={edit} />
          </Card>
          <div className="lg:sticky lg:top-20 lg:self-start">
            <p className="mb-2 text-xs font-medium tracking-wide text-ink/50 uppercase">Card preview</p>
            <div inert>
              <ProfileCardView card={preview} />
            </div>
          </div>
        </div>
      </Step>

      <Step n={4} title="Publish">
        <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink/70">
            {!profile.consent
              ? "Turn on consent in step 1 to publish."
              : profile.published
                ? "Your card is live in the directory."
                : "Happy with your card? Publish it to the directory."}
          </p>
          {profile.published ? (
            <Button variant="secondary" loading={publishing} onClick={() => setPublished(false)}>
              Unpublish
            </Button>
          ) : (
            <Button loading={publishing} disabled={!profile.consent || !draft.name.trim()} onClick={() => setPublished(true)}>
              Publish my card
            </Button>
          )}
        </Card>
      </Step>

      <ErrorText>{error}</ErrorText>

      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-xl"
          >
            <span className="text-sm">You have unsaved changes</span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setDraft(pickContent(profile));
                  setDirty(false);
                  setFromAi(false);
                }}
                className="rounded-lg px-3 py-1.5 text-sm text-white/70 hover:text-white"
              >
                Discard
              </button>
              <Button loading={saving} onClick={save} className="py-1.5">
                Save
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusLine({ profile }: { profile: MyProfile }) {
  const [dot, label] =
    profile.consent && profile.published
      ? ["bg-green-500", "Public in the directory"]
      : profile.published
        ? ["bg-amber-500", "Hidden, consent is off"]
        : ["bg-ink/30", "Draft, not public yet"];
  return (
    <p className="mt-1 flex items-center gap-2 text-sm text-ink/60">
      <span className={`size-2 rounded-full ${dot}`} /> {label}
    </p>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="animate-rise" style={{ animationDelay: `${n * 60}ms` }}>
      <p className="mb-2 flex items-center gap-2 text-sm font-medium text-ink/60">
        <span className="grid size-5 place-items-center rounded-full bg-spark text-[11px] text-white">{n}</span>
        {title}
      </p>
      {children}
    </div>
  );
}
