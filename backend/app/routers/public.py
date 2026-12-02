from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import Text, and_, cast, func, or_, select, text
from sqlalchemy.orm import Session

from app.db import get_db
from app.embeddings import embed_query
from app.models import Profile
from app.profiles import public_filter, to_card, to_public
from app.schemas import DirectoryPage, PublicProfile

router = APIRouter(tags=["public"])

# Semantic matches must be close to the best match and under a hard limit.
# bge-small distances are bunched together, so a fixed cutoff alone lets noise in.
# Both numbers were tuned by hand on the seed profiles.
MAX_DISTANCE = 0.42
BEST_MATCH_MARGIN = 0.05


def shown(field: str):
    return ~Profile.hidden_fields.contains([field])


def has_tag(column: str, value: str):
    return text(
        f"EXISTS (SELECT 1 FROM jsonb_array_elements_text(profiles.{column}) t "
        f"WHERE lower(t) = lower(:{column}_tag))"
    ).bindparams(**{f"{column}_tag": value})


@router.get("/profiles", response_model=DirectoryPage)
def list_profiles(
    q: str = Query("", max_length=200),
    skill: str = Query("", max_length=40),
    subject: str = Query("", max_length=40),
    grade: str = Query("", max_length=40),
    featured: bool = False,
    limit: int = Query(24, ge=1, le=60),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    filters = list(public_filter())
    if skill:
        filters.append(has_tag("skills", skill))
    if subject:
        filters.append(has_tag("subjects", subject))
    if grade:
        filters += [func.lower(Profile.grade) == grade.lower(), shown("grade")]
    if featured:
        filters.append(Profile.is_featured.is_(True))

    order = [Profile.is_featured.desc(), Profile.updated_at.desc()]
    q = q.strip()
    if q:
        like = f"%{q}%"
        keyword = or_(
            Profile.name.ilike(like),
            Profile.headline.ilike(like),
            Profile.bio.ilike(like),
            and_(Profile.school.ilike(like), shown("school")),
            cast(Profile.skills, Text).ilike(like),
            cast(Profile.subjects, Text).ilike(like),
            cast(Profile.research, Text).ilike(like),
            cast(Profile.projects, Text).ilike(like),
        )
        distance = Profile.embedding.cosine_distance(embed_query(q))
        best = db.scalar(select(func.min(distance)).where(*filters))
        cutoff = min(MAX_DISTANCE, (best or 0) + BEST_MATCH_MARGIN)
        filters.append(or_(keyword, distance < cutoff))
        order = [keyword.desc(), distance.asc()]

    total = db.scalar(select(func.count()).select_from(Profile).where(*filters))
    rows = db.scalars(select(Profile).where(*filters).order_by(*order).limit(limit).offset(offset))
    return DirectoryPage(items=[to_card(p) for p in rows], total=total or 0)


@router.get("/profiles/{slug}", response_model=PublicProfile)
def get_profile(slug: str, db: Session = Depends(get_db)):
    profile = db.scalar(select(Profile).where(Profile.slug == slug, *public_filter()))
    if not profile:
        raise HTTPException(404, "Profile not found")
    return to_public(profile)


@router.get("/directory/filters")
def directory_filters(db: Session = Depends(get_db)):
    def top_tags(column: str, limit: int) -> list[str]:
        rows = db.execute(
            text(
                f"SELECT min(t) AS tag, count(*) AS n FROM profiles, "
                f"jsonb_array_elements_text(profiles.{column}) t "
                "WHERE consent AND published AND slug IS NOT NULL "
                "GROUP BY lower(t) ORDER BY n DESC, tag LIMIT :limit"
            ),
            {"limit": limit},
        )
        return [r.tag for r in rows]

    grades = db.scalars(
        select(Profile.grade)
        .where(*public_filter(), Profile.grade != "", shown("grade"))
        .distinct()
        .order_by(Profile.grade)
    )
    return {"skills": top_tags("skills", 24), "subjects": top_tags("subjects", 12), "grades": list(grades)}


@router.get("/directory/export", response_model=list[PublicProfile])
def export_directory(db: Session = Depends(get_db)):
    """Every public profile, used for the sitemap and llms-full.txt."""
    rows = db.scalars(
        select(Profile)
        .where(*public_filter())
        .order_by(Profile.is_featured.desc(), Profile.name)
        .limit(2000)
    )
    return [to_public(p) for p in rows]
