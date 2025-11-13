import os
from datetime import timedelta
from typing import List

from dotenv import load_dotenv

load_dotenv()


class Settings:
    MONGO_URI: str = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    MONGO_DB_NAME: str = os.getenv("MONGO_DB_NAME", "ecommerce")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "supersecretkey")
    JWT_EXPIRES_IN: timedelta = timedelta(hours=int(os.getenv("JWT_EXPIRES_HOURS", "6")))
    CLIENT_ORIGIN: str = os.getenv("CLIENT_ORIGIN", "http://localhost:5173")
    RAZORPAY_KEY_ID: str = os.getenv("RAZORPAY_KEY_ID", "")
    RAZORPAY_KEY_SECRET: str = os.getenv("RAZORPAY_KEY_SECRET", "")

    @property
    def CLIENT_ORIGINS(self) -> List[str]:
        origins: List[str] = []
        raw = os.getenv("CLIENT_ORIGINS")
        if raw:
            origins.extend(origin.strip() for origin in raw.split(",") if origin.strip())
        if self.CLIENT_ORIGIN:
            origins.append(self.CLIENT_ORIGIN)

        # Common Vite dev server defaults
        defaults = [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:5174",
            "http://127.0.0.1:5174",
            "http://localhost:5175",
            "http://127.0.0.1:5175",
            "http://localhost:4173",
            "http://127.0.0.1:4173",
        ]
        origins.extend(defaults)

        # remove duplicates while preserving order
        seen = set()
        unique = []
        for origin in origins:
            if origin and origin not in seen:
                seen.add(origin)
                unique.append(origin)
        return unique


settings = Settings()
