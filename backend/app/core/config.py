import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "KisanSage AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Base paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    KNOWLEDGE_BASE_DIR: Path = BASE_DIR / "knowledge_base" / "documents"
    UPLOAD_DIR: Path = BASE_DIR / "uploads"
    REPORTS_DIR: Path = BASE_DIR / "reports"
    
    # Database
    DATABASE_URL: str = f"sqlite:///{BASE_DIR / 'kisansage.db'}"
    
    # AI & API keys
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    AI_MODEL_NAME: str = os.getenv("AI_MODEL_NAME", "gemini-2.5-flash")
    EMBEDDING_MODEL_NAME: str = os.getenv("EMBEDDING_MODEL_NAME", "text-embedding-004")
    
    # Weather
    OPEN_METEO_BASE_URL: str = "https://api.open-meteo.com/v1"
    DEFAULT_LATITUDE: float = 16.5062  # Andhra Pradesh / Amaravati default
    DEFAULT_LONGITUDE: float = 80.6480
    DEFAULT_LOCATION_NAME: str = "Vijayawada / Amaravati, AP"
    
    # Fallback and Demo Mode
    ALLOW_DEMO_FALLBACK: bool = True
    OFFLINE_MODE: bool = os.getenv("OFFLINE_MODE", "false").lower() == "true"

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

settings = Settings()

# Ensure directories exist
settings.KNOWLEDGE_BASE_DIR.mkdir(parents=True, exist_ok=True)
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.REPORTS_DIR.mkdir(parents=True, exist_ok=True)
