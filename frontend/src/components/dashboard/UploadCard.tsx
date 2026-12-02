"use client";

import { AnimatePresence, motion } from "motion/react";
import { FileText, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { ProfileContent } from "@/lib/types";
import { Button, Card, ErrorText, inputClass } from "../ui";

type ProjectNote = { id: string; title: string; link: string; description: string };

const STEPS = ["Reading your files", "Finding your research and projects", "Writing your card"];
const MAX_MB = 5;

export default function UploadCard({
  hasSource,
  onDraft,
}: {
  hasSource: boolean;
  onDraft: (draft: ProfileContent) => void;
}) {
  const [resume, setResume] = useState<File | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [projects, setProjects] = useState<ProjectNote[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 2200);
    return () => clearInterval(t);
  }, [loading]);

  const hasNew = Boolean(resume || files.length || projects.some((p) => p.title || p.link || p.description));

  async function generate() {
    setError("");
    setStep(0);
    setLoading(true);
    const form = new FormData();
    if (resume) form.append("resume", resume);
    files.forEach((f) => form.append("files", f));
    form.append("projects", JSON.stringify(projects.map((p) => ({ title: p.title, link: p.link, description: p.description }))));
    try {
      onDraft(await api<ProfileContent>("/me/generate", { method: "POST", body: form }));
      setResume(null);
      setFiles([]);
      setProjects([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate your card");
    } finally {
      setLoading(false);
    }
  }

  const updateProject = (i: number, patch: Partial<ProjectNote>) =>
    setProjects((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  return (
    <Card>
      <h2 className="font-semibold">Upload your resume or projects</h2>
      <p className="mt-1 text-sm text-ink/60">
        The AI reads them and drafts your card. You can review and edit everything before it goes public. We only keep
        the text, not the files.
      </p>

      <div className="mt-5 flex flex-col gap-4">
        <DropZone
          file={resume}
          onFile={(f) => {
            setError("");
            if (f && f.size > MAX_MB * 1024 * 1024) return setError(`Please use a file under ${MAX_MB} MB`);
            setResume(f);
          }}
        />

        <AnimatePresence initial={false}>
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-2 rounded-2xl bg-lavender/60 p-3">
                <div className="flex gap-2">
                  <input
                    value={p.title}
                    onChange={(e) => updateProject(i, { title: e.target.value })}
                    placeholder="Project name"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setProjects((ps) => ps.filter((_, j) => j !== i))}
                    aria-label="Remove project"
                    className="rounded-xl px-2.5 text-ink/40 hover:bg-white hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <input
                  value={p.link}
                  onChange={(e) => updateProject(i, { link: e.target.value })}
                  placeholder="Link (GitHub, website, paper). Optional"
                  className={inputClass}
                />
                <textarea
                  value={p.description}
                  onChange={(e) => updateProject(i, { description: e.target.value })}
                  placeholder="A few lines on what you did and what you used"
                  rows={2}
                  className={inputClass}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setProjects((ps) => [...ps, { id: crypto.randomUUID(), title: "", link: "", description: "" }])}
          >
            <Plus className="size-4" /> Add a project
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ink/10 bg-white px-4 py-2.5 text-sm font-medium transition-colors hover:border-spark/30 hover:text-spark">
            <FileText className="size-4" /> Attach project files
            <input
              type="file"
              multiple
              accept=".pdf,.txt,.md"
              className="sr-only"
              onChange={(e) => setFiles([...e.target.files ?? []].slice(0, 5))}
            />
          </label>
        </div>
        {files.length > 0 && (
          <p className="text-xs text-ink/60">
            Attached: {files.map((f) => f.name).join(", ")}{" "}
            <button type="button" onClick={() => setFiles([])} className="text-spark hover:underline">
              remove
            </button>
          </p>
        )}

        <ErrorText>{error}</ErrorText>

        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <Button onClick={generate} loading={loading} disabled={!hasNew && !hasSource}>
            <Sparkles className="size-4" />
            {hasNew ? "Generate my card" : hasSource ? "Regenerate from saved uploads" : "Generate my card"}
          </Button>
          <AnimatePresence mode="wait">
            {loading && (
              <motion.span
                key={step}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="text-sm text-ink/60"
              >
                {STEPS[step]}…
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Card>
  );
}

function DropZone({ file, onFile }: { file: File | null; onFile: (f: File | null) => void }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      onClick={() => input.current?.click()}
      className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors duration-200 ${
        over ? "border-spark bg-lavender" : "border-ink/10 hover:border-spark/40 hover:bg-lavender/40"
      }`}
    >
      <Upload className={`size-6 transition-colors ${over || file ? "text-spark" : "text-ink/35"}`} />
      {file ? (
        <p className="text-sm">
          <span className="font-medium">{file.name}</span>{" "}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFile(null);
              if (input.current) input.current.value = "";
            }}
            className="text-spark hover:underline"
          >
            remove
          </button>
        </p>
      ) : (
        <>
          <p className="text-sm font-medium">Drop your resume here, or click to choose</p>
          <p className="text-xs text-ink/50">PDF, up to {MAX_MB} MB</p>
        </>
      )}
      <input
        ref={input}
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}
