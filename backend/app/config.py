from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    app_name: str = "Supermarkt Prijsvergelijker"
    database_url: str = "sqlite+aiosqlite:///./supermarkt.db"
    travel_penalty_default: float = 2.0
    scrape_delay_min: float = 1.0
    scrape_delay_max: float = 3.0
    max_results_per_store: int = 5
    ah_api_base: str = "https://api.ah.nl"
    jumbo_api_base: str = "https://mobileapi.jumbo.com"
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:19006",
        "exp://localhost:8081",
    ]

    class Config:
        env_file = ".env"


settings = Settings()
