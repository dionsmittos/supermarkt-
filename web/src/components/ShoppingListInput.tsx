import { useState, useRef, KeyboardEvent } from 'react'
import { Plus, X, ShoppingCart, Trash2 } from 'lucide-react'

interface Props {
  items: string[]
  onAdd: (item: string) => void
  onRemove: (index: number) => void
  onClear: () => void
  onCompare: () => void
  loading: boolean
  travelPenalty: number
  onTravelPenaltyChange: (v: number) => void
}

export function ShoppingListInput({
  items, onAdd, onRemove, onClear, onCompare, loading, travelPenalty, onTravelPenaltyChange,
}: Props) {
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleAdd = () => {
    if (input.trim()) {
      onAdd(input)
      setInput('')
      inputRef.current?.focus()
    }
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleAdd()
  }

  const SUGGESTIONS = ['Melk', 'Brood', 'Kaas', 'Eieren', 'Boter', 'Appels', 'Pasta', 'Rijst']
  const unusedSuggestions = SUGGESTIONS.filter(s => !items.map(i => i.toLowerCase()).includes(s.toLowerCase()))

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <ShoppingCart className="text-ah" size={22} />
        Boodschappenlijst
      </h2>

      {/* Input row */}
      <div className="flex gap-2 mb-4">
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Bijv. halfvolle melk, brood..."
          className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ah focus:border-transparent"
        />
        <button
          onClick={handleAdd}
          disabled={!input.trim()}
          className="bg-ah text-white px-4 py-2.5 rounded-lg hover:bg-ah-dark disabled:opacity-40 transition-colors flex items-center gap-1"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Suggestions */}
      {unusedSuggestions.length > 0 && items.length === 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {unusedSuggestions.slice(0, 6).map(s => (
            <button
              key={s}
              onClick={() => onAdd(s)}
              className="text-xs bg-gray-100 hover:bg-ah-light text-gray-600 hover:text-ah-dark px-3 py-1 rounded-full transition-colors"
            >
              + {s}
            </button>
          ))}
        </div>
      )}

      {/* Items list */}
      {items.length > 0 && (
        <ul className="mb-4 space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 group">
              <span className="text-sm text-gray-700">{item}</span>
              <button
                onClick={() => onRemove(i)}
                className="text-gray-300 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
              >
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Travel penalty */}
      <div className="flex items-center gap-3 mb-5 bg-gray-50 rounded-lg px-3 py-2.5">
        <span className="text-sm text-gray-600 flex-1">Reiskosten per extra winkel</span>
        <span className="text-sm text-gray-400">€</span>
        <input
          type="number"
          value={travelPenalty}
          min={0}
          max={20}
          step={0.5}
          onChange={e => onTravelPenaltyChange(parseFloat(e.target.value) || 0)}
          className="w-16 text-sm border border-gray-200 rounded px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-ah"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onCompare}
          disabled={items.length === 0 || loading}
          className="flex-1 bg-ah text-white py-3 rounded-xl font-semibold hover:bg-ah-dark disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="animate-spin">⏳</span> Zoeken…
            </>
          ) : (
            <>
              <ShoppingCart size={18} /> Vergelijk prijzen
            </>
          )}
        </button>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="text-gray-400 hover:text-red-400 px-3 rounded-xl border border-gray-200 hover:border-red-200 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  )
}
