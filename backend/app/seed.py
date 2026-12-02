"""Load sample profiles so the directory isn't empty. Safe to run more than once.

Run: uv run python -m app.seed
"""
import json
import secrets
from pathlib import Path

from sqlalchemy import select

from app.auth import hash_password
from app.db import SessionLocal, init_db
from app.embeddings import refresh_embedding
from app.models import Profile, User
from app.profiles import make_slug
from app.schemas import ProfileContent


def main():
    init_db()
    seeds = json.loads((Path(__file__).parent / "seed_data.json").read_text())
    with SessionLocal() as db:
        for seed in seeds:
            email = seed["name"].lower().replace(" ", ".") + "@seed.buildemics.example"
            if db.scalar(select(User).where(User.email == email)):
                continue
            content = ProfileContent.model_validate(seed).model_dump()
            profile = Profile(**content, consent=True, published=True, is_featured=seed["featured"])
            profile.slug = make_slug(db, profile.name)
            refresh_embedding(profile)
            # Seed accounts get a random password nobody knows.
            db.add(User(email=email, password_hash=hash_password(secrets.token_urlsafe(24)), profile=profile))
            db.flush()
            print("Added", profile.slug)
        db.commit()


if __name__ == "__main__":
    main()
