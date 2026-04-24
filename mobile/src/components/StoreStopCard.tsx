import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import type { StoreStop } from '../types'
import { STORE_COLORS } from '../types'

interface Props {
  stop: StoreStop
  stopNumber: number
}

export function StoreStopCard({ stop, stopNumber }: Props) {
  const color = STORE_COLORS[stop.supermarket_slug] ?? '#666'

  return (
    <View style={[styles.card, { borderColor: color }]}>
      <View style={[styles.header, { backgroundColor: color + '22' }]}>
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={styles.badgeText}>{stopNumber}</Text>
        </View>
        <Text style={[styles.storeName, { color }]}>{stop.supermarket_name}</Text>
        <Text style={[styles.subtotal, { color }]}>€{stop.subtotal.toFixed(2)}</Text>
      </View>
      {stop.products.map(p => (
        <View key={p.external_id} style={styles.row}>
          <View style={styles.rowLeft}>
            <Text style={styles.productName}>{p.name}</Text>
            {p.unit ? <Text style={styles.unit}>{p.unit}</Text> : null}
            {p.on_sale ? (
              <View style={styles.saleBadge}>
                <Text style={styles.saleText}>aanbieding</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.price}>€{p.price.toFixed(2)}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 2,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  storeName: { flex: 1, fontWeight: '700', fontSize: 16 },
  subtotal: { fontWeight: '700', fontSize: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#eee',
  },
  rowLeft: { flex: 1, gap: 2 },
  productName: { fontSize: 14, color: '#333' },
  unit: { fontSize: 12, color: '#999' },
  saleBadge: { backgroundColor: '#fee2e2', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' },
  saleText: { color: '#dc2626', fontSize: 11, fontWeight: '600' },
  price: { fontWeight: '600', fontSize: 15, color: '#111' },
})
