"use client";

import { Plus, Trash2 } from "lucide-react";
import type { LinkItem, ProfileContent, ProjectItem, ResearchItem } from "@/lib/types";
import { Field, inputClass } from "../ui";
import TagInput from "./TagInput";

type Props = { value: ProfileContent; onChange: (v: ProfileContent) => void };

export default function ProfileEditor({ value, onChange }: Props) {
  const set = <K extends keyof ProfileContent>(key: K, v: ProfileContent[K]) => onChange({ ...value, [key]: v });
  const text = (key: "name" | "headline" | "school" | "grade" | "location" | "contact_email") => ({
    value: value[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key, e.target.value),
    className: inputClass,
  });

  return (
    <div className="flex flex-col gap-8">
      <Group title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input {...text("name")} maxLength={120} required />
          </Field>
          <Field label="Grade">
            <input {...text("grade")} maxLength={40} placeholder="Grade 11" />
          </Field>
        </div>
        <Field label="Headline" hint="One line on what you work on.">
          <input {...text("headline")} maxLength={200} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="School">
            <input {...text("school")} maxLength={200} />
          </Field>
          <Field label="City">
            <input {...text("location")} maxLength={120} placeholder="Pune, India" />
          </Field>
        </div>
        <Field label="Contact email" hint="Hidden by default. You can show it in Settings.">
          <input {...text("contact_email")} type="email" maxLength={255} />
        </Field>
        <Field label="About you">
          <textarea
            value={value.bio}
            onChange={(e) => set("bio", e.target.value)}
            rows={4}
            maxLength={2000}
            className={inputClass}
          />
        </Field>
      </Group>

      <Group title="Skills and subjects">
        <Field label="Skills" hint="Press Enter or comma after each one.">
          <TagInput value={value.skills} onChange={(v) => set("skills", v)} placeholder="Python, PCR, Data analysis" />
        </Field>
        <Field label="Subjects">
          <TagInput value={value.subjects} onChange={(v) => set("subjects", v)} placeholder="Biology, Climate Science" max={15} />
        </Field>
      </Group>

      <ListGroup<ResearchItem>
        title="Research"
        items={value.research}
        onChange={(v) => set("research", v)}
        empty={{ title: "", summary: "", field: "", year: "", link: "" }}
        addLabel="Add research"
        render={(item, update) => (
          <>
            <input value={item.title} onChange={(e) => update({ title: e.target.value })} placeholder="Title" maxLength={200} className={inputClass} />
            <div className="grid gap-2 sm:grid-cols-3">
              <input value={item.field} onChange={(e) => update({ field: e.target.value })} placeholder="Field" maxLength={100} className={inputClass} />
              <input value={item.year} onChange={(e) => update({ year: e.target.value })} placeholder="Year" maxLength={20} className={inputClass} />
              <input value={item.link} onChange={(e) => update({ link: e.target.value })} placeholder="Link (optional)" maxLength={500} className={inputClass} />
            </div>
            <textarea value={item.summary} onChange={(e) => update({ summary: e.target.value })} placeholder="What did you study and find?" rows={3} maxLength={1200} className={inputClass} />
          </>
        )}
      />

      <ListGroup<ProjectItem>
        title="Projects"
        items={value.projects}
        onChange={(v) => set("projects", v)}
        empty={{ title: "", summary: "", tech: [], link: "" }}
        addLabel="Add project"
        render={(item, update) => (
          <>
            <div className="grid gap-2 sm:grid-cols-2">
              <input value={item.title} onChange={(e) => update({ title: e.target.value })} placeholder="Title" maxLength={200} className={inputClass} />
              <input value={item.link} onChange={(e) => update({ link: e.target.value })} placeholder="Link (optional)" maxLength={500} className={inputClass} />
            </div>
            <textarea value={item.summary} onChange={(e) => update({ summary: e.target.value })} placeholder="What did you build?" rows={2} maxLength={1200} className={inputClass} />
            <TagInput value={item.tech} onChange={(tech) => update({ tech })} placeholder="Tech used" max={15} />
          </>
        )}
      />

      <ListGroup<LinkItem>
        title="Links"
        items={value.links}
        onChange={(v) => set("links", v)}
        empty={{ label: "", url: "" }}
        addLabel="Add link"
        render={(item, update) => (
          <div className="grid gap-2 sm:grid-cols-[160px_1fr]">
            <input value={item.label} onChange={(e) => update({ label: e.target.value })} placeholder="GitHub" maxLength={60} className={inputClass} />
            <input value={item.url} onChange={(e) => update({ url: e.target.value })} placeholder="https://" maxLength={500} className={inputClass} />
          </div>
        )}
      />
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-4 text-sm font-semibold tracking-wide text-ink/50 uppercase">{title}</legend>
      {children}
    </fieldset>
  );
}

function ListGroup<T>({
  title,
  items,
  onChange,
  empty,
  addLabel,
  render,
}: {
  title: string;
  items: T[];
  onChange: (items: T[]) => void;
  empty: T;
  addLabel: string;
  render: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  return (
    <Group title={title}>
      {items.map((item, i) => (
        <div key={i} className="relative flex flex-col gap-2 rounded-2xl bg-lavender/50 p-3 pr-12">
          {render(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}
          <button
            type="button"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            aria-label="Remove"
            className="absolute top-3 right-2 rounded-lg p-2 text-ink/40 hover:bg-white hover:text-red-600"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, empty])}
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-spark hover:underline"
      >
        <Plus className="size-4" /> {addLabel}
      </button>
    </Group>
  );
}
