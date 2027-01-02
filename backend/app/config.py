import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env", override=False)

def database_url():
    url = os.getenv("DATABASE_URL", "sqlite:///./prepverse.db")
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    return url

class Settings:
    APP_NAME: str = os.getenv("APP_NAME", "PrepVerse AI")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "prepverse_secret_key_2026_dev_secure")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))
    
    # Database
    DATABASE_URL: str = database_url()
    
    # External credentials (blank = fallback to intelligent mock services)
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    COACH_OPENAI_MODEL: str = os.getenv("COACH_OPENAI_MODEL", "gpt-4.1-mini")
    COACH_GEMINI_MODEL: str = os.getenv("COACH_GEMINI_MODEL", "gemini-3.5-flash-lite")
    COACH_ANTHROPIC_MODEL: str = os.getenv("COACH_ANTHROPIC_MODEL", "claude-sonnet-4-5-20250929")
    JUDGE0_URL: str = os.getenv("JUDGE0_URL", "")
    JUDGE0_API_KEY: str = os.getenv("JUDGE0_API_KEY", "")
    RAZORPAY_KEY_ID: str = os.getenv("RAZORPAY_KEY_ID", "")
    RAZORPAY_KEY_SECRET: str = os.getenv("RAZORPAY_KEY_SECRET", "")

settings = Settings()
