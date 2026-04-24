from fastapi import APIRouter, Query
from ..scrapers import SCRAPERS
from ..services.matcher import search_one_store
from ..schemas import ProductResult

router = APIRouter(prefix="/products", tags=["products"])


@router.get("/search", response_model=list[ProductResult])
async def search_products(
    q: str = Query(..., min_length=1, description="Product search term"),
    supermarket: str | None = Query(None, description="Filter by supermarket slug"),
    limit: int = Query(5, ge=1, le=20),
):
    """Search for a product in one or all supermarkets and return raw results."""
    slugs = [supermarket] if supermarket and supermarket in SCRAPERS else list(SCRAPERS.keys())

    import asyncio
    tasks = [search_one_store(SCRAPERS[slug], q, limit) for slug in slugs]
    results_nested = await asyncio.gather(*tasks)
    return [p for store in results_nested for p in store]


@router.get("/supermarkets")
async def list_supermarkets():
    return [
        {"slug": "albert-heijn", "name": "Albert Heijn", "website": "https://www.ah.nl"},
        {"slug": "jumbo", "name": "Jumbo", "website": "https://www.jumbo.com"},
    ]
