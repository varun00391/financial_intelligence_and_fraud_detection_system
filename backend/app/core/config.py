from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "AIFIDE Decision API"
    debug: bool = False

    database_url: str = "postgresql://aifide:aifide@localhost:5432/aifide"

    # Optional: Groq (default for explanations), Anthropic, or OpenAI
    groq_api_key: str | None = None
    groq_model: str = "meta-llama/llama-4-scout-17b-16e-instruct"
    anthropic_api_key: str | None = None
    openai_api_key: str | None = None
    llm_provider: str = "none"  # groq | anthropic | openai | none

    # CORS
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    jwt_secret_key: str = "dev-change-me-use-openssl-rand-hex-32"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 10080  # 7 days

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
