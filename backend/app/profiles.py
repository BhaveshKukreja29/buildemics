import re
import secrets

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Profile
from app.schemas import HIDEABLE_FIELDS, MyProfile, ProfileCard, ProfileContent, PublicProfile

CONTENT_FIELDS = list(ProfileContent.model_fields)
EMPTY = {"school": "", "grade": "", "location": "", "contact_email": "", "links": []}


def public_filter():
    return (Profile.consent.is_(True), Profile.published.is_(True), Profile.slug.is_not(None))


def make_slug(db: Session, name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:60] or "student"
    slug = base
    while db.scalar(select(Profile.id).where(Profile.slug == slug)):
        slug = f"{base}-{secrets.token_hex(2)}"
    return slug


def visible_content(profile: Profile) -> dict:
    data = {f: getattr(profile, f) for f in CONTENT_FIELDS}
    for field in set(profile.hidden_fields or []) & HIDEABLE_FIELDS:
        data[field] = EMPTY[field]
    return data


def to_public(profile: Profile) -> PublicProfile:
    return PublicProfile(
        **visible_content(profile),
        slug=profile.slug,
        is_featured=profile.is_featured,
        updated_at=profile.updated_at,
    )


def to_card(profile: Profile) -> ProfileCard:
    data = visible_content(profile)
    return ProfileCard(
        slug=profile.slug,
        name=data["name"],
        headline=data["headline"],
        school=data["school"],
        grade=data["grade"],
        skills=data["skills"][:6],
        subjects=data["subjects"][:3],
        is_featured=profile.is_featured,
        research_count=len(data["research"]),
        project_count=len(data["projects"]),
    )


def to_mine(profile: Profile) -> MyProfile:
    return MyProfile(
        **{f: getattr(profile, f) for f in CONTENT_FIELDS},
        hidden_fields=profile.hidden_fields or [],
        slug=profile.slug,
        consent=profile.consent,
        published=profile.published,
        is_featured=profile.is_featured,
        has_source=bool(profile.source_text),
        updated_at=profile.updated_at,
    )
