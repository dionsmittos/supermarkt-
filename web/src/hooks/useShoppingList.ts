import { useState, useCallback } from 'react'

export function useShoppingList(initial: string[] = []) {
  const [items, setItems] = useState<string[]>(initial)

  const addItem = useCallback((item: string) => {
    const trimmed = item.trim()
    if (trimmed && !items.includes(trimmed)) {
      setItems(prev => [...prev, trimmed])
    }
  }, [items])

  const removeItem = useCallback((index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index))
  }, [])

  const clearAll = useCallback(() => setItems([]), [])

  return { items, addItem, removeItem, clearAll, setItems }
}
