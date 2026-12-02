import os
import threading
from pathlib import Path

from app.models import Profile

MODEL_NAME = "BAAI/bge-small-en-v1.5"
# Kept inside the project so the model downloaded at build time is there at runtime.
CACHE_DIR = os.environ.get("FASTEMBED_CACHE", str(Path(__file__).resolve().parent.parent / ".cache" / "fastembed"))
_model = None
_lock = threading.Lock()


def _get_model():
    global _model
    with _lock:
        if _model is None:
            from fastembed import TextEmbedding

            _model = TextEmbedding(MODEL_NAME, cache_dir=CACHE_DIR)
    return _model


def warm_up():
    _get_model()


def embed_document(text: str) -> list[float]:
    return next(iter(_get_model().embed([text]))).tolist()


def embed_query(text: str) -> list[float]:
    return next(iter(_get_model().query_embed(text))).tolist()


def profile_document(profile: Profile) -> str:
    """Text used for semantic search. Hidden fields stay out of it."""
    hidden = set(profile.hidden_fields or [])
    parts = [profile.name, profile.headline, profile.bio]
    if "school" not in hidden:
        parts.append(profile.school)
    if "grade" not in hidden:
        parts.append(profile.grade)
    parts.append("Skills: " + ", ".join(profile.skills or []))
    parts.append("Subjects: " + ", ".join(profile.subjects or []))
    for r in profile.research or []:
        parts.append(f"Research: {r.get('title', '')}. {r.get('field', '')}. {r.get('summary', '')}")
    for p in profile.projects or []:
        parts.append(f"Project: {p.get('title', '')}. {p.get('summary', '')} {', '.join(p.get('tech', []))}")
    return "\n".join(x for x in parts if x)


def refresh_embedding(profile: Profile):
    profile.embedding = embed_document(profile_document(profile))


if __name__ == "__main__":
    warm_up()
    print("Embedding model ready in", CACHE_DIR)
