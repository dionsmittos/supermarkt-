import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, Platform,
} from 'react-native'
import * as Location from 'expo-location'
import { Ionicons } from '@expo/vector-icons'
import { SafeAreaView } from 'react-native-safe-area-context'

interface NearbyStore {
  name: string
  slug: string
  address: string
  distanceKm: number
  mapsUrl: string
  emoji: string
}

// In a real app this would call a Google Places / OpenStreetMap API.
// Here we return mock data with the user's real coordinates so GPS still fires.
function getMockNearbyStores(lat: number, lng: number): NearbyStore[] {
  return [
    {
      name: 'Albert Heijn',
      slug: 'albert-heijn',
      address: 'Kalverstraat 10, Amsterdam',
      distanceKm: 0.4,
      mapsUrl: `https://www.google.com/maps/search/Albert+Heijn/@${lat},${lng},14z`,
      emoji: '🔵',
    },
    {
      name: 'Jumbo',
      slug: 'jumbo',
      address: 'Leidsestraat 55, Amsterdam',
      distanceKm: 0.7,
      mapsUrl: `https://www.google.com/maps/search/Jumbo+supermarkt/@${lat},${lng},14z`,
      emoji: '🟡',
    },
    {
      name: 'Albert Heijn',
      slug: 'albert-heijn',
      address: 'Nieuwendijk 112, Amsterdam',
      distanceKm: 1.1,
      mapsUrl: `https://www.google.com/maps/search/Albert+Heijn/@${lat},${lng},14z`,
      emoji: '🔵',
    },
  ]
}

export default function MapScreen() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle')
  const [stores, setStores] = useState<NearbyStore[]>([])
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  const fetchLocation = async () => {
    setStatus('loading')
    const { status: perm } = await Location.requestForegroundPermissionsAsync()
    if (perm !== 'granted') {
      setStatus('denied')
      return
    }
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
    const { latitude: lat, longitude: lng } = loc.coords
    setCoords({ lat, lng })
    setStores(getMockNearbyStores(lat, lng))
    setStatus('granted')
  }

  useEffect(() => { fetchLocation() }, [])

  const openMaps = (url: string) => Linking.openURL(url)

  const openRoute = () => {
    if (!coords) return
    // Open a multi-stop route in Google Maps for all nearby stores (first 2)
    const stops = stores.slice(0, 2)
    const waypoints = stops.map(s => encodeURIComponent(s.address)).join('/')
    const url = Platform.OS === 'ios'
      ? `maps://0,0?q=${waypoints}`
      : `https://www.google.com/maps/dir/${waypoints}`
    Linking.openURL(url)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗺️ Nabijgelegen winkels</Text>
      </View>

      {status === 'loading' && (
        <View style={styles.center}>
          <Text style={styles.loadingText}>Locatie ophalen…</Text>
        </View>
      )}

      {status === 'denied' && (
        <View style={styles.center}>
          <Ionicons name="location-off-outline" size={56} color="#9ca3af" />
          <Text style={styles.permTitle}>Locatie vereist</Text>
          <Text style={styles.permBody}>Sta locatietoegang toe om nabijgelegen supermarkten te zien.</Text>
          <TouchableOpacity style={styles.btn} onPress={fetchLocation}>
            <Text style={styles.btnText}>Opnieuw proberen</Text>
          </TouchableOpacity>
        </View>
      )}

      {status === 'granted' && (
        <>
          {coords && (
            <View style={styles.coordsBar}>
              <Ionicons name="location" size={14} color="#0072CE" />
              <Text style={styles.coordsText}>
                {coords.lat.toFixed(4)}°N, {coords.lng.toFixed(4)}°E
              </Text>
              <TouchableOpacity onPress={fetchLocation}>
                <Ionicons name="refresh" size={14} color="#0072CE" />
              </TouchableOpacity>
            </View>
          )}

          <ScrollView contentContainerStyle={styles.list}>
            {stores.map((store, i) => (
              <TouchableOpacity
                key={i}
                style={styles.storeCard}
                onPress={() => openMaps(store.mapsUrl)}
                activeOpacity={0.7}
              >
                <Text style={styles.storeEmoji}>{store.emoji}</Text>
                <View style={styles.storeInfo}>
                  <Text style={styles.storeName}>{store.name}</Text>
                  <Text style={styles.storeAddress}>{store.address}</Text>
                </View>
                <View style={styles.distanceBox}>
                  <Text style={styles.distance}>{store.distanceKm.toFixed(1)} km</Text>
                  <Ionicons name="chevron-forward" size={16} color="#ccc" />
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={styles.routeBtn} onPress={openRoute}>
              <Ionicons name="navigate-outline" size={18} color="#fff" />
              <Text style={styles.routeBtnText}>Optimale route starten</Text>
            </TouchableOpacity>

            <Text style={styles.disclaimer}>
              * Locatiedata is indicatief. Winkellocaties worden binnenkort live opgehaald via Google Places.
            </Text>
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  header: { backgroundColor: '#0072CE', paddingHorizontal: 20, paddingVertical: 16 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  loadingText: { fontSize: 16, color: '#666' },
  permTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  permBody: { fontSize: 14, color: '#777', textAlign: 'center', lineHeight: 20 },
  btn: { backgroundColor: '#0072CE', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24, marginTop: 8 },
  btnText: { color: '#fff', fontWeight: '700' },
  coordsBar: {
    flexDirection: 'row', gap: 6, alignItems: 'center',
    backgroundColor: '#e8f0fb', paddingHorizontal: 16, paddingVertical: 8,
  },
  coordsText: { flex: 1, fontSize: 12, color: '#555' },
  list: { padding: 16, gap: 10 },
  storeCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#f0f0f0', gap: 12,
  },
  storeEmoji: { fontSize: 28 },
  storeInfo: { flex: 1 },
  storeName: { fontSize: 16, fontWeight: '700', color: '#222' },
  storeAddress: { fontSize: 13, color: '#888', marginTop: 2 },
  distanceBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  distance: { fontSize: 14, fontWeight: '600', color: '#0072CE' },
  routeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#16a34a', borderRadius: 12, paddingVertical: 14, marginTop: 8,
  },
  routeBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  disclaimer: { fontSize: 12, color: '#aaa', textAlign: 'center', marginTop: 8, lineHeight: 18 },
})
