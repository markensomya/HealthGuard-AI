from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    jwt_secret: str = "sih2024-healthguard-secret"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    openai_api_key: str = ""
    google_maps_api_key: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
