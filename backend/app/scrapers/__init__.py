from .albert_heijn import AlbertHeijnScraper
from .jumbo import JumboScraper

SCRAPERS: dict[str, type] = {
    "albert-heijn": AlbertHeijnScraper,
    "jumbo": JumboScraper,
}

__all__ = ["AlbertHeijnScraper", "JumboScraper", "SCRAPERS"]
