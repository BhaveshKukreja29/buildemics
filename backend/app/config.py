from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=("../.env", ".env"), env_ignore_empty=True, extra="ignore"
    )

    database_url: str = "postgresql://postgres:postgres@localhost:5432/buildemics"
    groq_api_key: str = ""
    secret_key: str = "dev-secret-change-me"
    admin_emails: str = ""
    cookie_secure: bool = False
    session_days: int = 30

    @property
    def sqlalchemy_url(self) -> str:
        # Render gives postgres:// or postgresql://, psycopg 3 needs its own prefix.
        url = self.database_url
        for prefix in ("postgres://", "postgresql://"):
            if url.startswith(prefix):
                return "postgresql+psycopg://" + url[len(prefix):]
        return url

    @property
    def admin_email_set(self) -> set[str]:
        return {e.strip().lower() for e in self.admin_emails.split(",") if e.strip()}


@lru_cache
def get_settings() -> Settings:
    return Settings()
