from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import admin_user
from app.db import get_db
from app.models import Profile, User
from app.schemas import ToggleIn

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(admin_user)])


class AdminRow(BaseModel):
    id: int
    email: str
    name: str
    slug: str | None
    consent: bool
    published: bool
    is_featured: bool


@router.get("/profiles", response_model=list[AdminRow])
def list_all(db: Session = Depends(get_db)):
    rows = db.execute(select(Profile, User.email).join(User).order_by(Profile.created_at.desc()))
    return [
        AdminRow(
            id=p.id,
            email=email,
            name=p.name,
            slug=p.slug,
            consent=p.consent,
            published=p.published,
            is_featured=p.is_featured,
        )
        for p, email in rows
    ]


@router.put("/profiles/{profile_id}/featured")
def set_featured(profile_id: int, body: ToggleIn, db: Session = Depends(get_db)):
    profile = db.get(Profile, profile_id)
    if not profile:
        raise HTTPException(404, "Profile not found")
    profile.is_featured = body.value
    db.commit()
    return {"ok": True}
