import json

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from pydantic import BaseModel, Field, ValidationError
from sqlalchemy.orm import Session

from app.auth import clear_session, current_user
from app.db import get_db
from app.embeddings import refresh_embedding
from app.extract import ExtractError, file_text, github_readme
from app.llm import GenerationError, generate_profile
from app.models import User
from app.profiles import CONTENT_FIELDS, make_slug, to_mine
from app.ratelimit import generate_limiter
from app.schemas import HIDEABLE_FIELDS, MyProfile, ProfileContent, ProfileUpdate, ToggleIn

router = APIRouter(prefix="/me", tags=["me"])


class ProjectNote(BaseModel):
    title: str = Field(default="", max_length=200)
    link: str = Field(default="", max_length=500)
    description: str = Field(default="", max_length=2000)


@router.get("/profile", response_model=MyProfile)
def get_profile(user: User = Depends(current_user)):
    return to_mine(user.profile)


@router.put("/profile", response_model=MyProfile)
def update_profile(body: ProfileUpdate, user: User = Depends(current_user), db: Session = Depends(get_db)):
    profile = user.profile
    data = body.model_dump()
    for field in CONTENT_FIELDS + ["hidden_fields"]:
        setattr(profile, field, data[field])
    if profile.published and not profile.name:
        raise HTTPException(400, "A published profile needs a name")
    refresh_embedding(profile)
    db.commit()
    return to_mine(profile)


@router.put("/consent", response_model=MyProfile)
def set_consent(body: ToggleIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    user.profile.consent = body.value
    db.commit()
    return to_mine(user.profile)


class PrivacyIn(BaseModel):
    hidden_fields: list[str]


@router.put("/privacy", response_model=MyProfile)
def set_privacy(body: PrivacyIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    user.profile.hidden_fields = sorted(set(body.hidden_fields) & HIDEABLE_FIELDS)
    refresh_embedding(user.profile)
    db.commit()
    return to_mine(user.profile)


@router.put("/publish", response_model=MyProfile)
def set_published(body: ToggleIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    profile = user.profile
    if body.value:
        if not profile.consent:
            raise HTTPException(400, "Turn on directory consent before publishing")
        if not profile.name.strip():
            raise HTTPException(400, "Add your name before publishing")
        if not profile.slug:
            profile.slug = make_slug(db, profile.name)
        refresh_embedding(profile)
    profile.published = body.value
    db.commit()
    return to_mine(profile)


@router.post("/generate", response_model=ProfileContent)
def generate(
    resume: UploadFile | None = File(None),
    files: list[UploadFile] = File(default_factory=list),
    projects: str = Form("[]"),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Build a draft card from uploads. Nothing is saved to the profile until the student saves it."""
    try:
        notes = [ProjectNote.model_validate(n) for n in json.loads(projects)][:15]
    except (json.JSONDecodeError, ValidationError, TypeError):
        raise HTTPException(400, "Project details are not in the right format")

    sections = []
    try:
        if resume and resume.filename:
            sections.append("## Resume\n" + file_text(resume.filename, resume.file.read()))
        for f in files[:5]:
            if f.filename:
                sections.append(f"## Project file: {f.filename}\n" + file_text(f.filename, f.file.read()))
    except ExtractError as e:
        raise HTTPException(400, str(e))

    for n in notes:
        if not (n.title or n.link or n.description):
            continue
        block = f"## Project added by the student: {n.title}\nLink: {n.link}\n{n.description}"
        readme = github_readme(n.link) if n.link else ""
        if readme:
            block += f"\nREADME from the repo:\n{readme}"
        sections.append(block)

    if sections:
        user.profile.source_text = "\n\n".join(sections)
        db.commit()
    elif not user.profile.source_text:
        raise HTTPException(400, "Upload a resume or add at least one project first")

    generate_limiter.check(f"user:{user.id}")
    try:
        return generate_profile(user.profile.source_text)
    except GenerationError as e:
        raise HTTPException(503, str(e))


@router.delete("")
def delete_account(response: Response, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(user)
    db.commit()
    clear_session(response)
    return {"ok": True}
