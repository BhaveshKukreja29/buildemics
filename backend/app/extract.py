import io
import re

import httpx
from pypdf import PdfReader
from pypdf.errors import PdfReadError

MAX_FILE_BYTES = 5 * 1024 * 1024
GITHUB_REPO = re.compile(r"github\.com/([\w.-]+)/([\w.-]+)", re.I)


class ExtractError(Exception):
    pass


def tidy(text: str) -> str:
    text = text.replace("\x00", "")
    text = re.sub(r"[ \t]+", " ", text)
    return re.sub(r"\n\s*\n+", "\n\n", text).strip()


def file_text(filename: str, data: bytes) -> str:
    if len(data) > MAX_FILE_BYTES:
        raise ExtractError(f"{filename} is larger than 5 MB")
    if filename.lower().endswith(".pdf") or data[:5] == b"%PDF-":
        try:
            reader = PdfReader(io.BytesIO(data))
            text = "\n".join(page.extract_text() or "" for page in reader.pages[:10])
        except (PdfReadError, ValueError, KeyError) as e:
            raise ExtractError(f"Could not read {filename}, is it a valid PDF?") from e
        text = tidy(text)
        if len(text) < 40:
            raise ExtractError(
                f"{filename} looks like a scanned image with no text. "
                "Try exporting it as a text PDF, or add your details as project notes."
            )
        return text
    if filename.lower().endswith((".txt", ".md")):
        return tidy(data.decode("utf-8", errors="ignore"))
    raise ExtractError(f"{filename}: only PDF, TXT and MD files are supported")


def github_readme(url: str) -> str:
    """Fetch a repo README so the AI knows what the project actually does."""
    match = GITHUB_REPO.search(url)
    if not match:
        return ""
    owner, repo = match.group(1), match.group(2).removesuffix(".git")
    try:
        r = httpx.get(
            f"https://api.github.com/repos/{owner}/{repo}/readme",
            headers={"Accept": "application/vnd.github.raw+json"},
            timeout=5,
        )
    except httpx.HTTPError:
        return ""
    return tidy(r.text)[:3000] if r.status_code == 200 else ""
