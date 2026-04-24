import logging
from .base import BaseScraper, ScrapedProduct

logger = logging.getLogger(__name__)

# Jumbo unofficial mobile API – reverse-engineered from the Jumbo app.
# Prices are returned in euro-cents as integers (89 = €0.89).
JUMBO_BASE = "https://mobileapi.jumbo.com"
JUMBO_SEARCH_PATH = "/v17/search"


class JumboScraper(BaseScraper):
    slug = "jumbo"
    name = "Jumbo"
    base_url = JUMBO_BASE

    def _get_headers(self) -> dict:
        headers = super()._get_headers()
        headers.update({
            "Accept": "application/json",
        })
        return headers

    async def search(self, query: str, limit: int = 5) -> list[ScrapedProduct]:
        await self._polite_delay()
        client = await self._get_client()
        try:
            resp = await client.get(
                JUMBO_SEARCH_PATH,
                params={"q": query, "limit": limit, "offset": 0},
                headers=self._get_headers(),
            )
            resp.raise_for_status()
            return self._parse(resp.json(), limit)
        except Exception as exc:
            logger.warning("Jumbo search failed for %r: %s", query, exc)
            return []

    def _parse(self, data: dict, limit: int) -> list[ScrapedProduct]:
        products: list[ScrapedProduct] = []
        items = (data.get("products") or {}).get("data", [])[:limit]
        for p in items:
            prices = p.get("prices") or {}
            price_block = prices.get("price") or {}
            amount_cents = price_block.get("amount")
            if amount_cents is None:
                continue
            price_now = amount_cents / 100.0

            promo = prices.get("promotionalLabel")
            was_block = prices.get("wasPrice") or {}
            was_cents = was_block.get("amount")
            original_price = was_cents / 100.0 if was_cents else None
            on_sale = bool(promo or original_price)

            image_info = p.get("imageInfo") or {}
            primary_view = (image_info.get("primaryView") or [{}])[0]
            image_url = primary_view.get("url")

            product_id = p.get("id", "")
            product_url = f"https://www.jumbo.com/producten/{product_id}" if product_id else None

            products.append(ScrapedProduct(
                external_id=str(product_id),
                name=p.get("title", ""),
                price=price_now,
                unit=p.get("quantity"),
                image_url=image_url,
                product_url=product_url,
                on_sale=on_sale,
                original_price=original_price,
                barcode=None,
                category=p.get("topLevelCategory") or p.get("category"),
                supermarket_slug=self.slug,
                supermarket_name=self.name,
            ))
        return products
