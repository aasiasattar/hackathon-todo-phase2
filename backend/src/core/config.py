from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Application
    app_name: str = "TaskFlow API"
    debug: bool = False

    # Database
    database_url: str = "sqlite:///./todo.db"
    database_echo: bool = False

    # JWT
    jwt_secret: str = "dev-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7

    # CORS
    cors_origins: str = "http://localhost:3000"

    # Cookie settings
    cookie_httponly: bool = True
    cookie_secure: bool = False  # Set True in production with HTTPS
    cookie_samesite: str = "lax"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
