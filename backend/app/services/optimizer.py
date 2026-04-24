"""Optimal supermarket routing given a shopping list and travel penalty."""
from itertools import combinations
from typing import Optional

from ..schemas import ItemComparison, OptimalPlan, ProductResult, StoreStop


def optimize(
    comparisons: list[ItemComparison],
    travel_penalty: float = 2.0,
) -> Optional[OptimalPlan]:
    """
    Find the cheapest combination of supermarket stops.

    With up to ~5 supermarkets the subset enumeration (2^5 = 32) is instant.
    For each candidate subset we check:
      total = sum(cheapest_price_in_subset per item) + travel_penalty * (stops - 1)
    """
    # Collect all supermarket slugs that appear in any match
    all_slugs: set[str] = set()
    for comp in comparisons:
        for m in comp.matches:
            all_slugs.add(m.supermarket_slug)

    if not all_slugs:
        return None

    supermarkets = sorted(all_slugs)
    best_total = float("inf")
    best_stops: list[str] = []
    best_assignment: dict[str, ProductResult] = {}

    for n in range(1, len(supermarkets) + 1):
        for subset in combinations(supermarkets, n):
            subset_set = set(subset)
            travel_cost = travel_penalty * (n - 1)
            assignment: dict[str, ProductResult] = {}
            total = travel_cost
            valid = True

            for comp in comparisons:
                available = [m for m in comp.matches if m.supermarket_slug in subset_set]
                if not available:
                    valid = False
                    break
                cheapest = min(available, key=lambda m: m.price)
                assignment[comp.query] = cheapest
                total += cheapest.price

            if valid and total < best_total:
                best_total = total
                best_stops = list(subset)
                best_assignment = assignment

    if not best_assignment:
        return None

    # Group items by supermarket for the plan output
    store_map: dict[str, list[ProductResult]] = {s: [] for s in best_stops}
    for query, product in best_assignment.items():
        store_map[product.supermarket_slug].append(product)

    stops: list[StoreStop] = []
    for slug in best_stops:
        prods = store_map[slug]
        if not prods:
            continue
        stops.append(StoreStop(
            supermarket_slug=slug,
            supermarket_name=prods[0].supermarket_name,
            items=[p.name for p in prods],
            products=prods,
            subtotal=round(sum(p.price for p in prods), 2),
        ))

    subtotal = round(sum(p.price for p in best_assignment.values()), 2)
    travel_cost = round(travel_penalty * (len(best_stops) - 1), 2)

    # Savings vs single most-expensive store
    store_totals: dict[str, float] = {}
    for comp in comparisons:
        for m in comp.matches:
            store_totals.setdefault(m.supermarket_slug, 0.0)
    for comp in comparisons:
        for m in comp.matches:
            # For each store that has ALL items, compute its single-store total
            pass

    # Simpler savings: compare against most expensive best-match combination
    single_store_totals: dict[str, float] = {}
    for slug in supermarkets:
        total = 0.0
        for comp in comparisons:
            available = [m for m in comp.matches if m.supermarket_slug == slug]
            if not available:
                total = float("inf")
                break
            total += min(available, key=lambda m: m.price).price
        single_store_totals[slug] = total

    finite_totals = {k: v for k, v in single_store_totals.items() if v != float("inf")}
    if finite_totals:
        most_expensive_slug = max(finite_totals, key=finite_totals.get)  # type: ignore[arg-type]
        most_expensive_total = finite_totals[most_expensive_slug]
        cheapest_single_slug = min(finite_totals, key=finite_totals.get)  # type: ignore[arg-type]
        cheapest_single_total = finite_totals[cheapest_single_slug]
        savings = round(most_expensive_total - best_total, 2)
    else:
        savings = 0.0
        cheapest_single_slug = None
        cheapest_single_total = None

    return OptimalPlan(
        stops=stops,
        subtotal=subtotal,
        travel_cost=travel_cost,
        total=round(best_total, 2),
        savings_vs_single_most_expensive=max(0.0, savings),
        cheapest_single_store=cheapest_single_slug,
        cheapest_single_store_total=cheapest_single_total,
    )
