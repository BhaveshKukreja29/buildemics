# Buildemics Student Directory

A public directory of Buildemics students. Students sign up, give consent, upload a resume or projects, and AI turns it into a profile card they can edit and publish. Anyone can browse and search without logging in.

## Stack

- **Frontend:** Next.js 16, Tailwind CSS, Motion
- **Backend:** FastAPI, SQLAlchemy, Postgres with pgvector
- **AI:** Groq for profile cards, fastembed (`bge-small-en-v1.5`) for search
- **Hosting:** Vercel for frontend and Render for API and the database

## How it works

1. Sign up with email and password (argon2 hashes, httpOnly session cookie).
2. Turn on "Show my profile in the Buildemics public directory". Nothing is public without it.
3. Upload a resume PDF, project links and notes, or project files. GitHub links also pull the repo README.
4. Groq returns a card as strict JSON. Models are tried in order: `gpt-oss-120b`, then `gpt-oss-20b`, then `qwen3.8-27b`.
5. Edit the card with a live preview, save, and publish.
6. The card shows up in the directory and at `/students/<name>`.

## Features

- **Search:** keyword plus semantic search, so "climate research" also finds environment work. Filters for skill, subject, grade and featured students.
- **Buildemics Researcher badge:** set by an admin on `/admin`, shown first in the directory. Admins come from the `ADMIN_EMAILS` env var.
- **Privacy:** students can hide school, grade, city, email and links per field. Hidden fields are left out of every public output, including search. Contact email is hidden by default. Accounts can be deleted.
- **Share:** share button and an Open Graph image for every profile.
- **Free tier wake up:** the frontend checks `/health` and shows a small message while the backend wakes up.

## LLM indexing

Discovery: the sitemap is advertised in `robots.txt`, and `llms.txt` is served at the
site root by convention.

Also added:

- Markdown copy of each profile at `/students/<name>.md`
- `/llms-full.txt` with every public profile
- `robots.txt` that allows AI crawlers and blocks private pages
- Canonical URLs
- Richer JSON-LD: skills, school, links, research and projects
- `CollectionPage` JSON-LD on the directory
- Filter URLs like `/?q=climate` and `/?skill=Python`

## Run locally

You need Docker, Node 20+ and [uv](https://docs.astral.sh/uv/).

```bash
docker compose up -d
cp .env.example .env            # add GROQ_API_KEY

cd backend
uv sync
uv run python -m app.seed       # 10 sample profiles
uv run uvicorn app.main:app --reload

cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The frontend proxies `/api/*` to the backend on port 8000.

## Deploy

`render.yaml` creates the database and API on Render. Set `GROQ_API_KEY` and `ADMIN_EMAILS` on the API. The frontend deploys to Vercel from the `frontend/` directory with `API_URL` (the Render API URL) and `SITE_URL` (the Vercel URL) set as environment variables.