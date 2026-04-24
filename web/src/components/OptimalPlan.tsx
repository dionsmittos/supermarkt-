import { Download, MapPin, Euro, Sparkles } from 'lucide-react'
import type { OptimalPlan as Plan } from '../types'
import { SUPERMARKET_COLORS, SUPERMARKET_EMOJI } from '../types'

interface Props {
  plan: Plan
  travelPenalty: number
  listName: string
  onExport: (format: 'text' | 'pdf') => void
}

export function OptimalPlan({ plan, travelPenalty, listName, onExport }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="text-green-600" size={20} />
          <h2 className="text-lg font-bold text-gray-800">Optimaal boodschappenplan</h2>
        </div>
        {plan.savings_vs_single_most_expensive > 0 && (
          <div className="bg-green-600 text-white text-sm font-bold px-3 py-1.5 rounded-full">
            Bespaar €{plan.savings_vs_single_most_expensive.toFixed(2)}
          </div>
        )}
      </div>

      {/* Store stops */}
      <div className="p-6 space-y-4">
        {plan.stops.map((stop, i) => {
          const colors = SUPERMARKET_COLORS[stop.supermarket_slug] ?? { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' }
          return (
            <div key={stop.supermarket_slug} className={`rounded-xl border-2 ${colors.border} overflow-hidden`}>
              <div className={`${colors.bg} px-4 py-3 flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <MapPin size={16} className={colors.text} />
                  <span className={`font-bold ${colors.text}`}>
                    Stop {i + 1}: {stop.supermarket_name}
                  </span>
                </div>
                <span className={`font-bold ${colors.text}`}>€{stop.subtotal.toFixed(2)}</span>
              </div>
              <ul className="px-4 py-3 space-y-1.5">
                {stop.products.map(p => (
                  <li key={p.external_id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">
                      {p.name}
                      {p.unit && <span className="text-gray-400 ml-1">({p.unit})</span>}
                      {p.on_sale && <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">aanbieding</span>}
                    </span>
                    <span className="font-semibold text-gray-900">€{p.price.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      {/* Summary */}
      <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 space-y-1.5">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotaal boodschappen</span>
          <span>€{plan.subtotal.toFixed(2)}</span>
        </div>
        {plan.travel_cost > 0 && (
          <div className="flex justify-between text-sm text-gray-600">
            <span>Reiskosten ({plan.stops.length - 1}× extra stop à €{travelPenalty.toFixed(2)})</span>
            <span>€{plan.travel_cost.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base text-gray-900 pt-1 border-t border-gray-200">
          <span>Totaal</span>
          <span className="flex items-center gap-1"><Euro size={16} />€{plan.total.toFixed(2)}</span>
        </div>
        {plan.savings_vs_single_most_expensive > 0 && (
          <p className="text-xs text-green-600 pt-1">
            ✓ Je bespaart €{plan.savings_vs_single_most_expensive.toFixed(2)} ten opzichte van alles bij de duurste winkel kopen.
          </p>
        )}
      </div>

      {/* Export */}
      <div className="px-6 py-4 border-t border-gray-100 flex gap-2">
        <button
          onClick={() => onExport('pdf')}
          className="flex items-center gap-2 bg-gray-800 text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Download size={15} /> PDF downloaden
        </button>
        <button
          onClick={() => onExport('text')}
          className="flex items-center gap-2 border border-gray-200 text-gray-600 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Download size={15} /> Tekstbestand
        </button>
      </div>
    </div>
  )
}
