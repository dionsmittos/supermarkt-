import logging
from typing import Optional
from .base import BaseScraper, ScrapedProduct, normalize_name

logger = logging.getLogger(__name__)

# Albert Heijn unofficial mobile API – publicly accessible, no auth required.
# Endpoint documented by community reverse-engineering of the Appie app.
AH_BASE = "https://api.ah.nl"
AH_SEARCH_PATH = "/mobile-services/product/search/v2"


class AlbertHeijnScraper(BaseScraper):
    slug = "albert-heijn"
    name = "Albert Heijn"
    base_url = AH_BASE

    def _get_headers(self) -> dict:
        headers = super()._get_headers()
        headers.update({
            "x-clientname": "appie",
            "Accept": "application/json",
        })
        return headers

    async def search(self, query: str, limit: int = 5) -> list[ScrapedProduct]:
        await self._polite_delay()
        client = await self._get_client()
        try:
            resp = await client.get(
                AH_SEARCH_PATH,
                params={"query": query, "page": 0, "size": limit},
                headers=self._get_headers(),
            )
            resp.raise_for_status()
            return self._parse(resp.json(), limit)
        except Exception as exc:
            logger.warning("AH search failed for %r: %s", query, exc)
            return []

    def _parse(self, data: dict, limit: int) -> list[ScrapedProduct]:
        products: list[ScrapedProduct] = []
        for card in data.get("cards", [])[:limit]:
            for p in card.get("products", []):
                price_info = p.get("price", {}) or {}
                price_now: Optional[float] = price_info.get("now")
                if price_now is None:
                    continue
                price_was: Optional[float] = price_info.get("was")
                images = p.get("images", []) or []
                image_url = images[0].get("url") if images else None
                link = p.get("link", "")
                product_url = f"https://www.ah.nl{link}" if link else None
                products.append(ScrapedProduct(
                    external_id=str(p.get("id", "")),
                    name=p.get("title", ""),
                    price=float(price_now),
                    unit=price_info.get("unitSize"),
                    image_url=image_url,
                    product_url=product_url,
                    on_sale=price_was is not None,
                    original_price=float(price_was) if price_was else None,
                    barcode=None,
                    category=p.get("subCategory") or p.get("mainCategory"),
                    supermarket_slug=self.slug,
                    supermarket_name=self.name,
                ))
        return products
