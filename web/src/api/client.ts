import axios from 'axios'
import type { CompareResponse, ExportRequest } from '../types'

const api = axios.create({ baseURL: '/api/v1' })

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

export async function exportPlan(req: ExportRequest): Promise<Blob> {
  const { data } = await api.post('/shopping/export', req, { responseType: 'blob' })
  return data
}

export async function searchProducts(q: string, supermarket?: string) {
  const { data } = await api.get('/products/search', {
    params: { q, supermarket, limit: 5 },
  })
  return data
}
