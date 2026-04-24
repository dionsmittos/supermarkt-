import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ShoppingListInput } from './components/ShoppingListInput'
import { PriceTable } from './components/PriceTable'
import { OptimalPlan } from './components/OptimalPlan'
import { useShoppingList } from './hooks/useShoppingList'
import { compareShoppingList, exportPlan } from './api/client'
import type { CompareResponse } from './types'

export default function App() {
  const { items, addItem, removeItem, clearAll } = useShoppingList()
  const [travelPenalty, setTravelPenalty] = useState(2.0)
  const [result, setResult] = useState<CompareResponse | null>(null)

  const mutation = useMutation({
    mutationFn: () => compareShoppingList(items, travelPenalty),
    onSuccess: data => setResult(data),
  })

  const handleExport = async (format: 'text' | 'pdf') => {
    if (!result?.optimal_plan) return
    const blob = await exportPlan({
      plan: result.optimal_plan,
      format,
      list_name: 'Boodschappenlijst',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `boodschappen.${format === 'pdf' ? 'pdf' : 'txt'}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-ah text-white px-6 py-4 shadow-md">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <span className="text-2xl">🛒</span>
          <div>
            <h1 className="text-xl font-bold">Supermarkt Prijsvergelijker</h1>
            <p className="text-ah-light text-xs">Vergelijk Albert Heijn & Jumbo • Optimale route</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left panel */}
        <div className="lg:col-span-1">
          <ShoppingListInput
            items={items}
            onAdd={addItem}
            onRemove={removeItem}
            onClear={clearAll}
            onCompare={() => mutation.mutate()}
            loading={mutation.isPending}
            travelPenalty={travelPenalty}
            onTravelPenaltyChange={setTravelPenalty}
          />
        </div>

        {/* Right panel */}
        <div className="lg:col-span-2 space-y-6">
          {mutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
              Fout bij het ophalen van prijzen. Controleer of de backend draait op poort 8000.
            </div>
          )}

          {result && (
            <>
              {result.optimal_plan && (
                <OptimalPlan
                  plan={result.optimal_plan}
                  travelPenalty={result.travel_penalty}
                  listName="Boodschappenlijst"
                  onExport={handleExport}
                />
              )}
              <PriceTable comparisons={result.items} />
            </>
          )}

          {!result && !mutation.isPending && (
            <div className="flex flex-col items-center justify-center h-64 text-gray-300 gap-3">
              <span className="text-6xl">🛍️</span>
              <p className="text-sm">Voeg producten toe en klik op "Vergelijk prijzen"</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
