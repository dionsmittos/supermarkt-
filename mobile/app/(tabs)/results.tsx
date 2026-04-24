import React, { useState } from 'react'
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Share, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useShoppingStore } from '../../src/store/shoppingStore'
import { StoreStopCard } from '../../src/components/StoreStopCard'
import { PriceRow } from '../../src/components/PriceRow'
import { exportPlanText } from '../../src/api/client'

type Tab = 'plan' | 'prices'

export default function ResultsScreen() {
  const cachedResult = useShoppingStore(s => s.cachedResult)
  const travelPenalty = useShoppingStore(s => s.travelPenalty)
  const [tab, setTab] = useState<Tab>('plan')

  const handleShare = async () => {
    if (!cachedResult?.optimal_plan) return
    try {
      const text = await exportPlanText(cachedResult.optimal_plan, 'Boodschappenlijst')
      await Share.share({ message: text, title: 'Boodschappenlijst' })
    } catch {
      Alert.alert('Fout', 'Kon de lijst niet delen.')
    }
  }

  if (!cachedResult) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>🛍️</Text>
        <Text style={styles.emptyTitle}>Geen vergelijking</Text>
        <Text style={styles.emptyBody}>Voeg producten toe op het boodschappen-tabblad en tik op "Vergelijk prijzen".</Text>
      </SafeAreaView>
    )
  }

  const plan = cachedResult.optimal_plan

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Vergelijkingsresultaten</Text>
        <TouchableOpacity onPress={handleShare} style={styles.shareBtn}>
          <Ionicons name="share-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Savings banner */}
      {plan && plan.savings_vs_single_most_expensive > 0 && (
        <View style={styles.savingsBanner}>
          <Ionicons name="checkmark-circle" size={20} color="#16a34a" />
          <Text style={styles.savingsText}>
            Bespaar €{plan.savings_vs_single_most_expensive.toFixed(2)} met dit plan!
          </Text>
        </View>
      )}

      {/* Tab switcher */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'plan' && styles.tabActive]}
          onPress={() => setTab('plan')}
        >
          <Text style={[styles.tabText, tab === 'plan' && styles.tabTextActive]}>Boodschappenplan</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'prices' && styles.tabActive]}
          onPress={() => setTab('prices')}
        >
          <Text style={[styles.tabText, tab === 'prices' && styles.tabTextActive]}>Alle prijzen</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {tab === 'plan' && plan ? (
          <>
            {plan.stops.map((stop, i) => (
              <StoreStopCard key={stop.supermarket_slug} stop={stop} stopNumber={i + 1} />
            ))}
            {/* Summary */}
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotaal</Text>
                <Text style={styles.summaryValue}>€{plan.subtotal.toFixed(2)}</Text>
              </View>
              {plan.travel_cost > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>
                    Reiskosten ({plan.stops.length - 1}× €{travelPenalty.toFixed(2)})
                  </Text>
                  <Text style={styles.summaryValue}>€{plan.travel_cost.toFixed(2)}</Text>
                </View>
              )}
              <View style={[styles.summaryRow, styles.summaryTotal]}>
                <Text style={styles.summaryTotalLabel}>Totaal</Text>
                <Text style={styles.summaryTotalValue}>€{plan.total.toFixed(2)}</Text>
              </View>
            </View>
          </>
        ) : (
          cachedResult.items.map(comp => (
            <PriceRow key={comp.query} comparison={comp} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#333', marginBottom: 8 },
  emptyBody: { fontSize: 15, color: '#777', textAlign: 'center', lineHeight: 22 },
  header: {
    backgroundColor: '#0072CE', paddingHorizontal: 20, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  shareBtn: { padding: 4 },
  savingsBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#dcfce7', paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#bbf7d0',
  },
  savingsText: { color: '#16a34a', fontWeight: '600', fontSize: 14 },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#0072CE' },
  tabText: { fontSize: 14, color: '#999', fontWeight: '500' },
  tabTextActive: { color: '#0072CE', fontWeight: '700' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  summary: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginTop: 4, gap: 8 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 14, color: '#666' },
  summaryValue: { fontSize: 14, color: '#333' },
  summaryTotal: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8, marginTop: 4 },
  summaryTotalLabel: { fontSize: 16, fontWeight: '800', color: '#111' },
  summaryTotalValue: { fontSize: 16, fontWeight: '800', color: '#111' },
})
