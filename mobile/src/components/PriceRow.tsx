import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import type { ItemComparison } from '../types'
import { STORE_COLORS, STORE_EMOJI } from '../types'

interface Props {
  comparison: ItemComparison
}

export function PriceRow({ comparison }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.query} numberOfLines={1}>{comparison.query}</Text>
      <View style={styles.prices}>
        {comparison.matches.map(m => {
          const isCheapest = comparison.cheapest?.supermarket_slug === m.supermarket_slug
          const color = STORE_COLORS[m.supermarket_slug] ?? '#666'
          return (
            <View
              key={m.supermarket_slug}
              style={[styles.priceBox, isCheapest && { backgroundColor: color + '22', borderColor: color }]}
            >
              <Text style={styles.emoji}>{STORE_EMOJI[m.supermarket_slug]}</Text>
              <Text style={[styles.price, isCheapest && { color, fontWeight: '700' }]}>
                €{m.price.toFixed(2)}
              </Text>
              {m.unit ? <Text style={styles.unit}>{m.unit}</Text> : null}
            </View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  query: { fontWeight: '600', fontSize: 15, color: '#222', marginBottom: 8, textTransform: 'capitalize' },
  prices: { flexDirection: 'row', gap: 8 },
  priceBox: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: '#f9f9f9',
  },
  emoji: { fontSize: 16 },
  price: { fontSize: 15, color: '#333', fontWeight: '500', marginTop: 2 },
  unit: { fontSize: 11, color: '#aaa', marginTop: 1 },
})
