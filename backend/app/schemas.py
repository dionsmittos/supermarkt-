from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ── Supermarket ────────────────────────────────────────────────────────────────

class SupermarketSchema(BaseModel):
    id: int
    name: str
    slug: str
    website: str
    logo_url: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Product ────────────────────────────────────────────────────────────────────

class ProductResult(BaseModel):
    external_id: str
    name: str
    price: float
    unit: Optional[str] = None
    image_url: Optional[str] = None
    product_url: Optional[str] = None
    on_sale: bool = False
    original_price: Optional[float] = None
    supermarket_slug: str
    supermarket_name: str
    scraped_at: Optional[datetime] = None
    match_score: float = 1.0  # 0-1 fuzzy match score against query


# ── Shopping compare ───────────────────────────────────────────────────────────

class CompareRequest(BaseModel):
    items: list[str] = Field(..., min_length=1, description="Product queries, e.g. ['melk', 'brood']")
    travel_penalty: float = Field(2.0, ge=0, description="Extra cost per additional supermarket stop")


class ItemComparison(BaseModel):
    query: str
    matches: list[ProductResult]
    cheapest: Optional[ProductResult] = None


class StoreStop(BaseModel):
    supermarket_slug: str
    supermarket_name: str
    items: list[str]
    products: list[ProductResult]
    subtotal: float


class OptimalPlan(BaseModel):
    stops: list[StoreStop]
    subtotal: float
    travel_cost: float
    total: float
    savings_vs_single_most_expensive: float
    cheapest_single_store: Optional[str] = None
    cheapest_single_store_total: Optional[float] = None


class CompareResponse(BaseModel):
    items: list[ItemComparison]
    optimal_plan: Optional[OptimalPlan] = None
    travel_penalty: float


# ── Export ─────────────────────────────────────────────────────────────────────

class ExportRequest(BaseModel):
    plan: OptimalPlan
    format: str = Field("text", pattern="^(text|pdf)$")
    list_name: str = "Boodschappenlijst"


# ── Shopping list (saved) ──────────────────────────────────────────────────────

class ShoppingListCreate(BaseModel):
    name: str = "Mijn boodschappenlijst"
    items: list[str]


class ShoppingListSchema(BaseModel):
    id: int
    name: str
    created_at: datetime
    items: list[str]

    model_config = {"from_attributes": True}


# ── Scraper ────────────────────────────────────────────────────────────────────

class ScrapeRequest(BaseModel):
    supermarket_slug: str
    queries: list[str]


class ScrapeStatus(BaseModel):
    supermarket: str
    products_scraped: int
    errors: list[str]
    duration_seconds: float
