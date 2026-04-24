import asyncio
import random
import re
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional

import httpx

USER_AGENTS = [
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/124.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
    "Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
]


@dataclass
class ScrapedProduct:
    external_id: str
    name: str
    price: float
    unit: Optional[str]
    image_url: Optional[str]
    product_url: Optional[str]
    on_sale: bool
    original_price: Optional[float]
    barcode: Optional[str]
    category: Optional[str]
    supermarket_slug: str
    supermarket_name: str


def normalize_name(name: str) -> str:
    """Lowercase, strip brand prefixes, collapse whitespace."""
    name = name.lower().strip()
    # remove leading brand names like "ah ", "jumbo "
    for prefix in ("ah ", "albert heijn ", "jumbo ", "lidl ", "plus ", "dirk "):
        if name.startswith(prefix):
            name = name[len(prefix):]
    # normalize whitespace
    name = re.sub(r"\s+", " ", name)
    return name


class BaseScraper(ABC):
    slug: str
    name: str
    base_url: str

    def __init__(self, delay_min: float = 1.0, delay_max: float = 3.0):
        self.delay_min = delay_min
        self.delay_max = delay_max
        self._client: Optional[httpx.AsyncClient] = None

    def _get_headers(self) -> dict:
        return {"User-Agent": random.choice(USER_AGENTS)}

    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            self._client = httpx.AsyncClient(
                base_url=self.base_url,
                headers=self._get_headers(),
                timeout=15.0,
                follow_redirects=True,
            )
        return self._client

    async def _polite_delay(self):
        await asyncio.sleep(random.uniform(self.delay_min, self.delay_max))

    @abstractmethod
    async def search(self, query: str, limit: int = 5) -> list[ScrapedProduct]:
        """Search for products by query string."""

    async def close(self):
        if self._client and not self._client.is_closed:
            await self._client.aclose()
