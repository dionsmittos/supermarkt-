import axios from 'axios'
import type { CompareResponse } from '../types'

// Change this to your backend URL when running on a device
export const API_BASE_URL = __DEV__
  ? 'http://192.168.1.1:8000/api/v1'   // Replace with your machine's LAN IP
  : 'https://your-production-api.com/api/v1'

const api = axios.create({ baseURL: API_BASE_URL, timeout: 30_000 })

export async function compareShoppingList(
  items: string[],
  travelPenalty: number,
): Promise<CompareResponse> {
  const { data } = await api.post<CompareResponse>('/shopping/compare', {
    items,
    travel_penalty: travelPenalty,
  })
  return data
}

export async function exportPlanText(plan: CompareResponse['optimal_plan'], listName: string): Promise<string> {
  const { data } = await api.post('/shopping/export', {
    plan,
    format: 'text',
    list_name: listName,
  }, { responseType: 'text' })
  return data
}

export async function searchProducts(q: string, supermarket?: string) {
  const { data } = await api.get('/products/search', {
    params: { q, supermarket, limit: 5 },
  })
  return data
}
