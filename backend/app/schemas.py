from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator

HIDEABLE_FIELDS = {"school", "grade", "location", "contact_email", "links"}


def clean_url(value: str) -> str:
    value = value.strip()
    if not value:
        return ""
    if "://" not in value:
        value = "https://" + value
    if not value.lower().startswith(("http://", "https://")):
        raise ValueError("Links must start with http:// or https://")
    return value


class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    id: int
    email: str
    is_admin: bool


class ResearchItem(BaseModel):
    title: str = Field(max_length=200)
    summary: str = Field(default="", max_length=1200)
    field: str = Field(default="", max_length=100)
    year: str = Field(default="", max_length=20)
    link: str = Field(default="", max_length=500)

    _url = field_validator("link")(clean_url)


class ProjectItem(BaseModel):
    title: str = Field(max_length=200)
    summary: str = Field(default="", max_length=1200)
    tech: list[str] = Field(default_factory=list, max_length=15)
    link: str = Field(default="", max_length=500)

    _url = field_validator("link")(clean_url)


class LinkItem(BaseModel):
    label: str = Field(max_length=60)
    url: str = Field(max_length=500)

    _url = field_validator("url")(clean_url)


class ProfileContent(BaseModel):
    name: str = Field(default="", max_length=120)
    headline: str = Field(default="", max_length=200)
    school: str = Field(default="", max_length=200)
    grade: str = Field(default="", max_length=40)
    location: str = Field(default="", max_length=120)
    contact_email: str = Field(default="", max_length=255)
    bio: str = Field(default="", max_length=2000)
    skills: list[str] = Field(default_factory=list, max_length=30)
    subjects: list[str] = Field(default_factory=list, max_length=15)
    research: list[ResearchItem] = Field(default_factory=list, max_length=10)
    projects: list[ProjectItem] = Field(default_factory=list, max_length=15)
    links: list[LinkItem] = Field(default_factory=list, max_length=10)

    @field_validator("skills", "subjects")
    @classmethod
    def dedupe_tags(cls, tags: list[str]) -> list[str]:
        seen, out = set(), []
        for tag in tags:
            tag = tag.strip()[:40]
            if tag and tag.lower() not in seen:
                seen.add(tag.lower())
                out.append(tag)
        return out


class ProfileUpdate(ProfileContent):
    hidden_fields: list[str] = Field(default_factory=list)

    @field_validator("hidden_fields")
    @classmethod
    def only_hideable(cls, fields: list[str]) -> list[str]:
        return sorted(set(fields) & HIDEABLE_FIELDS)


class MyProfile(ProfileUpdate):
    slug: str | None
    consent: bool
    published: bool
    is_featured: bool
    has_source: bool
    updated_at: datetime


class PublicProfile(ProfileContent):
    slug: str
    is_featured: bool
    updated_at: datetime


class ProfileCard(BaseModel):
    slug: str
    name: str
    headline: str
    school: str
    grade: str
    skills: list[str]
    subjects: list[str]
    is_featured: bool
    research_count: int
    project_count: int


class DirectoryPage(BaseModel):
    items: list[ProfileCard]
    total: int


class ToggleIn(BaseModel):
    value: bool
