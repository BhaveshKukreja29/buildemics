# Buildemics Student Directory

A public directory of Buildemics students. A student signs up, gives consent, uploads a resume or projects, and AI turns it into a profile card. Anyone can browse and search the directory without logging in.

## Stack

- **Frontend:** Next.js 16 (React, App Router), Tailwind CSS, Motion
- **Backend:** FastAPI, SQLAlchemy, Postgres with pgvector
- **AI:** Groq for profile generation, fastembed (`bge-small-en-v1.5`) for semantic search
- **Hosting:** Render (free tier) for both services and the database

## How it works

1. **Login.** Email and password. Passwords are hashed with argon2. The session is a signed token in an httpOnly cookie.
2. **Consent.** Every profile starts private. The toggle "Show my profile in the Buildemics public directory" has to be on before anything is public. Turning it off hides the profile straight away.
3. **Upload.** A resume PDF, project links with short notes, and optional project files (PDF, TXT, MD). For GitHub links the backend also reads the repo README. Only the extracted text is kept, never the files.
4. **AI card.** The text goes to Groq with a strict JSON schema, so the output always has the right shape. Models are tried in order and the next one takes over on rate limits or bad output:
   `qwen/qwen3.8-27b` → `openai/gpt-oss-120b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile`.
   The prompt tells the model to use only facts from the source, skip phone numbers and addresses, not guess gender, and fix messy PDF text.
5. **Review.** The draft fills an editor with a live card preview. Nothing is saved until the student saves.
6. **Publish.** The card shows up in the directory and gets its own page at `/students/<name>`.
7. **Browse.** Search and filter by skill, subject, grade, or Buildemics Researchers only.

## Search

Search mixes keyword matching with semantic matching. Each profile gets an embedding from its visible fields. A query matches if it contains the words, or if its embedding is close to the best match (within a small margin and under a hard limit). So "students who did climate research" finds climate and environment work without needing exact words.

## Featured students

Admins mark students who completed a Buildemics research programme. They get a "Buildemics Researcher" badge and show first in the directory. Admins are set with the `ADMIN_EMAILS` env var and get an `/admin` page.

## Privacy

- Nothing is public without consent, and consent can be turned off any time.
- Students can hide school, grade, city, contact email and links. Hidden fields are removed from the public page, JSON-LD, markdown, llms.txt and the search index.
- Contact email is hidden by default.
- The AI is told to keep school and city out of the bio, so hiding them actually hides them.
- Students can delete their account, which deletes everything.

## LLM indexing

What the brief asked for:

- Server-rendered profile pages
- Clean URLs: `/students/<name>`
- `schema.org` Person in JSON-LD, wrapped in a `ProfilePage`
- Sitemap at `/sitemap.xml`
- `/llms.txt`

What else I did:

- **Markdown version of every profile** at `/students/<name>.md`, linked from the page with `<link rel="alternate" type="text/markdown">`.
- **`/llms-full.txt`** with every public profile in one file.
- **`robots.txt` names AI crawlers** (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Google-Extended and others) and allows them, while blocking private pages.
- **Canonical URLs** on every profile.
- **Richer JSON-LD:** `knowsAbout` for skills and subjects, `affiliation` for school, `sameAs` for links, research and projects as `CreativeWork`, and `memberOf` Buildemics for featured students.
- **`CollectionPage` with an `ItemList`** on the directory page.
- **Open Graph images** for every profile and the home page.
- **Searchable URLs** like `/?q=climate` and `/?skill=Python`, so assistants can link to a filtered view.
- **Fast first render even when the backend sleeps:** the directory waits at most 3 seconds on the server, then loads in the browser.

## Running locally

You need Docker, Node 20+ and [uv](https://docs.astral.sh/uv/).

```bash
# 1. Database
docker compose up -d

# 2. Env. Only GROQ_API_KEY is required, the rest have local defaults.
cp .env.example .env

# 3. Backend on :8000
cd backend
uv sync
uv run python -m app.seed      # 10 sample profiles
uv run uvicorn app.main:app --reload

# 4. Frontend on :3000
cd frontend
npm install
npm run dev
```

The frontend proxies `/api/*` to the backend, so the session cookie stays on one domain.

## Deploying on Render

`render.yaml` sets up the database, the API and the web app. After creating the Blueprint, fill in:

| Service | Variable | Value |
|---|---|---|
| buildemics-api | `GROQ_API_KEY` | your Groq key |
| buildemics-api | `ADMIN_EMAILS` | comma-separated admin emails |
| buildemics-web | `API_URL` | public URL of buildemics-api |
| buildemics-web | `SITE_URL` | public URL of buildemics-web |

The free tier sleeps after 15 minutes idle. The frontend checks `/health` on load and shows a small "waking up" message until the backend answers.

## Project layout

```
backend/app/
  main.py         app setup and /health
  models.py       users and profiles
  schemas.py      request and response shapes
  auth.py         passwords and session cookie
  llm.py          Groq generation with model fallback
  extract.py      PDF text and GitHub README fetch
  embeddings.py   search embeddings
  routers/        auth, me, public, admin
  seed.py         sample data
frontend/src/
  app/            pages, sitemap, robots, llms.txt, OG images
  components/     UI, directory, dashboard
  lib/            API helpers, types, JSON-LD, markdown
```
