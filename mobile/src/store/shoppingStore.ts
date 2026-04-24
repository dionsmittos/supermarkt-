import { create } from 'zustand'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { CompareResponse } from '../types'

const CACHE_KEY = 'supermarkt_cached_result'
const LIST_KEY = 'supermarkt_last_list'

interface ShoppingStore {
  items: string[]
  travelPenalty: number
  cachedResult: CompareResponse | null
  addItem: (item: string) => void
  removeItem: (index: number) => void
  clearItems: () => void
  setTravelPenalty: (v: number) => void
  cacheResult: (result: CompareResponse) => Promise<void>
  loadCachedResult: () => Promise<void>
}

export const useShoppingStore = create<ShoppingStore>((set, get) => ({
  items: [],
  travelPenalty: 2.0,
  cachedResult: null,

  addItem: (item) => {
    const trimmed = item.trim()
    if (!trimmed || get().items.includes(trimmed)) return
    const next = [...get().items, trimmed]
    set({ items: next })
    AsyncStorage.setItem(LIST_KEY, JSON.stringify(next))
  },

  removeItem: (index) => {
    const next = get().items.filter((_, i) => i !== index)
    set({ items: next })
    AsyncStorage.setItem(LIST_KEY, JSON.stringify(next))
  },

  clearItems: () => {
    set({ items: [] })
    AsyncStorage.removeItem(LIST_KEY)
  },

  setTravelPenalty: (v) => set({ travelPenalty: v }),

  cacheResult: async (result) => {
    set({ cachedResult: result })
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ result, ts: Date.now() }))
  },

  loadCachedResult: async () => {
    try {
      const [raw, list] = await Promise.all([
        AsyncStorage.getItem(CACHE_KEY),
        AsyncStorage.getItem(LIST_KEY),
      ])
      if (raw) {
        const { result } = JSON.parse(raw)
        set({ cachedResult: result })
      }
      if (list) {
        set({ items: JSON.parse(list) })
      }
    } catch {
      // ignore
    }
  },
}))
