export interface ProductResult {
  external_id: string
  name: string
  price: number
  unit?: string
  image_url?: string
  product_url?: string
  on_sale: boolean
  original_price?: number
  supermarket_slug: string
  supermarket_name: string
  match_score: number
}

export interface ItemComparison {
  query: string
  matches: ProductResult[]
  cheapest?: ProductResult
}

export interface StoreStop {
  supermarket_slug: string
  supermarket_name: string
  items: string[]
  products: ProductResult[]
  subtotal: number
}

export interface OptimalPlan {
  stops: StoreStop[]
  subtotal: number
  travel_cost: number
  total: number
  savings_vs_single_most_expensive: number
  cheapest_single_store?: string
  cheapest_single_store_total?: number
}

export interface CompareResponse {
  items: ItemComparison[]
  optimal_plan?: OptimalPlan
  travel_penalty: number
}

export const STORE_COLORS: Record<string, string> = {
  'albert-heijn': '#0072CE',
  jumbo: '#F5C400',
}

export const STORE_EMOJI: Record<string, string> = {
  'albert-heijn': '🔵',
  jumbo: '🟡',
}
