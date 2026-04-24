import { ExternalLink, TrendingDown } from 'lucide-react'
import type { ItemComparison } from '../types'
import { SUPERMARKET_COLORS, SUPERMARKET_EMOJI } from '../types'

interface Props {
  comparisons: ItemComparison[]
}

export function PriceTable({ comparisons }: Props) {
  const allSlugs = [...new Set(comparisons.flatMap(c => c.matches.map(m => m.supermarket_slug)))]

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-lg font-bold text-gray-800">Prijsvergelijking per product</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
              <th className="text-left px-6 py-3 font-medium">Product</th>
              {allSlugs.map(slug => (
                <th key={slug} className="px-4 py-3 font-medium text-center">
                  {SUPERMARKET_EMOJI[slug]} {slug === 'albert-heijn' ? 'Albert Heijn' : 'Jumbo'}
                </th>
              ))}
              <th className="px-4 py-3 font-medium text-center">Goedkoopst</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {comparisons.map((comp) => {
              const priceBySlug = Object.fromEntries(
                comp.matches.map(m => [m.supermarket_slug, m])
              )
              return (
                <tr key={comp.query} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-800 capitalize">{comp.query}</td>
                  {allSlugs.map(slug => {
                    const match = priceBySlug[slug]
                    const isCheapest = comp.cheapest?.supermarket_slug === slug
                    const colors = SUPERMARKET_COLORS[slug]
                    return (
                      <td key={slug} className="px-4 py-4 text-center">
                        {match ? (
                          <div className={`inline-flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg ${isCheapest ? colors.bg : ''}`}>
                            <span className={`font-bold ${isCheapest ? colors.text : 'text-gray-700'}`}>
                              €{match.price.toFixed(2)}
                            </span>
                            {match.unit && <span className="text-xs text-gray-400">{match.unit}</span>}
                            {match.on_sale && (
                              <span className="text-xs text-red-500 font-medium">aanbieding</span>
                            )}
                            {match.product_url && (
                              <a href={match.product_url} target="_blank" rel="noreferrer"
                                className="text-gray-300 hover:text-gray-500">
                                <ExternalLink size={11} />
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                    )
                  })}
                  <td className="px-4 py-4 text-center">
                    {comp.cheapest && (
                      <div className="flex items-center justify-center gap-1 text-green-600 font-semibold">
                        <TrendingDown size={14} />
                        €{comp.cheapest.price.toFixed(2)}
                        <span className="text-xs font-normal text-gray-400">
                          ({SUPERMARKET_EMOJI[comp.cheapest.supermarket_slug]})
                        </span>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
