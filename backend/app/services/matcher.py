"""Cross-supermarket product matching via fuzzy string similarity."""
import asyncio
import logging
from typing import Optional

from rapidfuzz import fuzz

from ..scrapers.base import ScrapedProduct, normalize_name
from ..scrapers import SCRAPERS
from ..schemas import ProductResult, ItemComparison

logger = logging.getLogger(__name__)


def _to_product_result(p: ScrapedProduct, query: str) -> ProductResult:
    score = fuzz.token_sort_ratio(normalize_name(query), normalize_name(p.name)) / 100.0
    return ProductResult(
        external_id=p.external_id,
        name=p.name,
        price=p.price,
        unit=p.unit,
        image_url=p.image_url,
        product_url=p.product_url,
        on_sale=p.on_sale,
        original_price=p.original_price,
        supermarket_slug=p.supermarket_slug,
        supermarket_name=p.supermarket_name,
        match_score=round(score, 3),
    )


async def search_one_store(
    scraper_cls,
    query: str,
    limit: int = 5,
) -> list[ProductResult]:
    scraper = scraper_cls()
    try:
        raw = await scraper.search(query, limit=limit)
        return [_to_product_result(p, query) for p in raw]
    finally:
        await scraper.close()


async def compare_product(
    query: str,
    supermarket_slugs: Optional[list[str]] = None,
    limit_per_store: int = 5,
) -> ItemComparison:
    """Search all (or selected) supermarkets for query and return best match per store."""
    slugs = supermarket_slugs or list(SCRAPERS.keys())
    tasks = [
        search_one_store(SCRAPERS[slug], query, limit=limit_per_store)
        for slug in slugs
        if slug in SCRAPERS
    ]
    results_per_store: list[list[ProductResult]] = await asyncio.gather(*tasks)

    # Pick best match from each store (highest fuzzy score)
    best_matches: list[ProductResult] = []
    for store_results in results_per_store:
        if store_results:
            best = max(store_results, key=lambda r: r.match_score)
            best_matches.append(best)

    cheapest: Optional[ProductResult] = None
    if best_matches:
        cheapest = min(best_matches, key=lambda r: r.price)

    return ItemComparison(
        query=query,
        matches=best_matches,
        cheapest=cheapest,
    )
