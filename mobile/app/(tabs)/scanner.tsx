import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Ionicons } from '@expo/vector-icons'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { searchProducts } from '../../src/api/client'
import { useShoppingStore } from '../../src/store/shoppingStore'

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions()
  const [scanned, setScanned] = useState(false)
  const [scanning, setScanning] = useState(false)
  const addItem = useShoppingStore(s => s.addItem)
  const router = useRouter()

  useEffect(() => {
    if (!permission?.granted) requestPermission()
  }, [])

  const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
    if (scanned) return
    setScanned(true)
    setScanning(true)

    try {
      // Search by barcode on both stores
      const results = await searchProducts(data)
      if (results.length > 0) {
        const productName = results[0].name
        Alert.alert(
          'Product gevonden',
          `${productName}\n€${results[0].price.toFixed(2)} bij ${results[0].supermarket_name}`,
          [
            { text: 'Annuleren', style: 'cancel', onPress: () => setScanned(false) },
            {
              text: 'Toevoegen aan lijst',
              onPress: () => {
                addItem(productName)
                router.push('/(tabs)/')
              },
            },
          ],
        )
      } else {
        Alert.alert(
          'Niet gevonden',
          `Barcode ${data} niet gevonden in de database.`,
          [{ text: 'Opnieuw proberen', onPress: () => setScanned(false) }],
        )
      }
    } catch {
      Alert.alert('Fout', 'Kon barcode niet opzoeken. Controleer de internetverbinding.', [
        { text: 'OK', onPress: () => setScanned(false) },
      ])
    } finally {
      setScanning(false)
    }
  }

  if (!permission) return <View style={styles.center}><Text>Permissies laden…</Text></View>

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Ionicons name="camera-off-outline" size={64} color="#9ca3af" />
        <Text style={styles.permissionTitle}>Camera toegang vereist</Text>
        <Text style={styles.permissionBody}>
          Geef toestemming om barcodes te scannen en producten snel toe te voegen.
        </Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>Toestemming geven</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'qr', 'code128'] }}
      >
        {/* Overlay */}
        <View style={styles.overlay}>
          <View style={styles.topOverlay} />
          <View style={styles.middleRow}>
            <View style={styles.sideOverlay} />
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <View style={styles.sideOverlay} />
          </View>
          <View style={styles.bottomOverlay}>
            <Text style={styles.hintText}>
              {scanning ? 'Zoeken…' : scanned ? 'Gevonden!' : 'Richt op een barcode'}
            </Text>
            {scanned && !scanning && (
              <TouchableOpacity style={styles.retryBtn} onPress={() => setScanned(false)}>
                <Ionicons name="refresh" size={16} color="#fff" />
                <Text style={styles.retryText}>Opnieuw scannen</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </CameraView>
    </View>
  )
}

const FRAME_SIZE = 260
const CORNER = 20
const CORNER_BORDER = 4
const OVERLAY_BG = 'rgba(0,0,0,0.55)'

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  camera: { flex: 1 },
  permissionContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  permissionTitle: { fontSize: 20, fontWeight: '700', color: '#333', marginTop: 8 },
  permissionBody: { fontSize: 15, color: '#777', textAlign: 'center', lineHeight: 22 },
  permissionBtn: { marginTop: 8, backgroundColor: '#0072CE', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  permissionBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  overlay: { flex: 1 },
  topOverlay: { flex: 1, backgroundColor: OVERLAY_BG },
  middleRow: { flexDirection: 'row', height: FRAME_SIZE },
  sideOverlay: { flex: 1, backgroundColor: OVERLAY_BG },
  scanFrame: { width: FRAME_SIZE, height: FRAME_SIZE },
  bottomOverlay: {
    flex: 1, backgroundColor: OVERLAY_BG, alignItems: 'center',
    justifyContent: 'flex-start', paddingTop: 20, gap: 12,
  },
  hintText: { color: '#fff', fontSize: 15, fontWeight: '500' },
  retryBtn: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: '#0072CE', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  retryText: { color: '#fff', fontWeight: '600' },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: '#fff' },
  cornerTL: { top: 0, left: 0, borderTopWidth: CORNER_BORDER, borderLeftWidth: CORNER_BORDER },
  cornerTR: { top: 0, right: 0, borderTopWidth: CORNER_BORDER, borderRightWidth: CORNER_BORDER },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_BORDER, borderLeftWidth: CORNER_BORDER },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_BORDER, borderRightWidth: CORNER_BORDER },
})
