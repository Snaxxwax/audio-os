import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    RPA_RUNS_ROOT: str = os.getenv("RPA_RUNS_ROOT", "backend/runs")
    RPA_REAPER_BIN: str = os.getenv("RPA_REAPER_BIN", "/usr/bin/reaper")
    RPA_USE_XVFB: bool = os.getenv("RPA_USE_XVFB", "true").lower() == "true"
    RPA_MAX_CONCURRENCY: int = int(os.getenv("RPA_MAX_CONCURRENCY", "1"))
    RPA_RETENTION_HOURS: int = int(os.getenv("RPA_RETENTION_HOURS", "48"))

    class Config:
        env_file = ".env"

settings = Settings()
