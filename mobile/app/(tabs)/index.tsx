import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { Ionicons } from '@expo/vector-icons'
import { useShoppingStore } from '../../src/store/shoppingStore'
import { compareShoppingList } from '../../src/api/client'
import { scheduleAanbiedingAlert } from '../../src/hooks/useNotifications'
import { SafeAreaView } from 'react-native-safe-area-context'

const SUGGESTIONS = ['Melk', 'Brood', 'Kaas', 'Eieren', 'Boter', 'Appels', 'Pasta', 'Rijst']

export default function HomeScreen() {
  const router = useRouter()
  const { items, travelPenalty, addItem, removeItem, clearItems, setTravelPenalty, cacheResult } = useShoppingStore()
  const [input, setInput] = useState('')

  const mutation = useMutation({
    mutationFn: () => compareShoppingList(items, travelPenalty),
    onSuccess: async (data) => {
      await cacheResult(data)
      // Fire notification for any on-sale items
      for (const comp of data.items) {
        const onSaleMatch = comp.matches.find(m => m.on_sale)
        if (onSaleMatch) {
          await scheduleAanbiedingAlert(comp.query, onSaleMatch.supermarket_name, onSaleMatch.price)
        }
      }
      router.push('/(tabs)/results')
    },
    onError: () =>
      Alert.alert('Fout', 'Kan geen verbinding maken met de server. Controleer je netwerk en of de backend draait.'),
  })

  const handleAdd = () => {
    if (input.trim()) {
      addItem(input)
      setInput('')
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🛒 Boodschappenlijst</Text>
          <Text style={styles.headerSub}>Albert Heijn & Jumbo vergelijker</Text>
        </View>

        <FlatList
          data={items}
          keyExtractor={(_, i) => String(i)}
          ListHeaderComponent={
            <View style={styles.inputSection}>
              {/* Input */}
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={input}
                  onChangeText={setInput}
                  onSubmitEditing={handleAdd}
                  placeholder="Bijv. halfvolle melk..."
                  returnKeyType="done"
                  placeholderTextColor="#aaa"
                />
                <TouchableOpacity style={styles.addBtn} onPress={handleAdd} disabled={!input.trim()}>
                  <Ionicons name="add" size={22} color="#fff" />
                </TouchableOpacity>
              </View>

              {/* Suggestions */}
              {items.length === 0 && (
                <View style={styles.suggestions}>
                  {SUGGESTIONS.filter(s => !items.includes(s)).slice(0, 6).map(s => (
                    <TouchableOpacity key={s} style={styles.suggestionChip} onPress={() => addItem(s)}>
                      <Text style={styles.suggestionText}>+ {s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Travel penalty */}
              <View style={styles.penaltyRow}>
                <Ionicons name="car-outline" size={16} color="#666" />
                <Text style={styles.penaltyLabel}>Reiskosten per extra winkel</Text>
                <View style={styles.penaltyInput}>
                  <Text style={styles.euro}>€</Text>
                  <TextInput
                    style={styles.penaltyNum}
                    value={String(travelPenalty)}
                    onChangeText={v => setTravelPenalty(parseFloat(v) || 0)}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              {items.length > 0 && (
                <Text style={styles.sectionLabel}>{items.length} product{items.length !== 1 ? 'en' : ''}</Text>
              )}
            </View>
          }
          renderItem={({ item, index }) => (
            <View style={styles.listItem}>
              <Text style={styles.listItemText}>{item}</Text>
              <TouchableOpacity onPress={() => removeItem(index)}>
                <Ionicons name="close-circle" size={20} color="#ccc" />
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />

        {/* Compare button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.compareBtn, (items.length === 0 || mutation.isPending) && styles.compareBtnDisabled]}
            onPress={() => mutation.mutate()}
            disabled={items.length === 0 || mutation.isPending}
          >
            {mutation.isPending
              ? <ActivityIndicator color="#fff" />
              : <>
                  <Ionicons name="search" size={18} color="#fff" />
                  <Text style={styles.compareBtnText}>Vergelijk prijzen</Text>
                </>
            }
          </TouchableOpacity>
          {items.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={clearItems}>
              <Ionicons name="trash-outline" size={20} color="#f87171" />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  flex: { flex: 1 },
  header: { backgroundColor: '#0072CE', paddingHorizontal: 20, paddingVertical: 16 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  headerSub: { color: '#cce4f7', fontSize: 13, marginTop: 2 },
  inputSection: { padding: 16 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: {
    flex: 1, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14,
    paddingVertical: 11, fontSize: 15, borderWidth: 1, borderColor: '#e5e7eb', color: '#111',
  },
  addBtn: { backgroundColor: '#0072CE', borderRadius: 10, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  suggestionChip: { backgroundColor: '#e8f0fb', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  suggestionText: { color: '#004F9E', fontSize: 13, fontWeight: '500' },
  penaltyRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 12,
  },
  penaltyLabel: { flex: 1, fontSize: 13, color: '#555' },
  penaltyInput: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  euro: { fontSize: 14, color: '#666' },
  penaltyNum: { width: 48, textAlign: 'center', fontSize: 15, fontWeight: '600', color: '#111' },
  sectionLabel: { fontSize: 12, color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  listContent: { paddingBottom: 100 },
  listItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 6,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: '#f0f0f0',
  },
  listItemText: { fontSize: 15, color: '#333' },
  footer: {
    padding: 16, borderTopWidth: 1, borderTopColor: '#f0f0f0',
    backgroundColor: '#fff', flexDirection: 'row', gap: 10,
  },
  compareBtn: {
    flex: 1, backgroundColor: '#0072CE', borderRadius: 12, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  compareBtnDisabled: { opacity: 0.5 },
  compareBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  clearBtn: {
    borderWidth: 1, borderColor: '#fee2e2', borderRadius: 12,
    paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center',
  },
})
