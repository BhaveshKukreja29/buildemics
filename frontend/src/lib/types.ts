export type ResearchItem = {
  title: string;
  summary: string;
  field: string;
  year: string;
  link: string;
};

export type ProjectItem = {
  title: string;
  summary: string;
  tech: string[];
  link: string;
};

export type LinkItem = { label: string; url: string };

export type ProfileContent = {
  name: string;
  headline: string;
  school: string;
  grade: string;
  location: string;
  contact_email: string;
  bio: string;
  skills: string[];
  subjects: string[];
  research: ResearchItem[];
  projects: ProjectItem[];
  links: LinkItem[];
};

export type HideableField = "school" | "grade" | "location" | "contact_email" | "links";

export type MyProfile = ProfileContent & {
  hidden_fields: HideableField[];
  slug: string | null;
  consent: boolean;
  published: boolean;
  is_featured: boolean;
  has_source: boolean;
  updated_at: string;
};

export type PublicProfile = ProfileContent & {
  slug: string;
  is_featured: boolean;
  updated_at: string;
};

export type ProfileCard = {
  slug: string;
  name: string;
  headline: string;
  school: string;
  grade: string;
  skills: string[];
  subjects: string[];
  is_featured: boolean;
  research_count: number;
  project_count: number;
};

export type DirectoryPage = { items: ProfileCard[]; total: number };

export type Filters = { skills: string[]; subjects: string[]; grades: string[] };

export type User = { id: number; email: string; is_admin: boolean };
