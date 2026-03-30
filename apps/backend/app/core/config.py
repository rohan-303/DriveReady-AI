from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="DRIVE_READY_", env_file=".env", extra="ignore")

    env: str = "development"
    database_url: str = "sqlite:///./driveready.db"
    jwt_secret: str = "change-me"
    jwt_algorithm: str = "HS256"
    openai_api_key: str | None = None
    openai_model: str = "gpt-5-mini"


settings = Settings()
