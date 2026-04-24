import { useEffect } from 'react'
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('price-alerts', {
      name: 'Prijsaanbiedingen',
      importance: Notifications.AndroidImportance.DEFAULT,
    })
  }
  const { status } = await Notifications.requestPermissionsAsync()
  return status === 'granted'
}

export async function scheduleAanbiedingAlert(productName: string, supermarketName: string, price: number) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💰 Aanbieding gevonden!',
      body: `${productName} is in de aanbieding bij ${supermarketName} voor €${price.toFixed(2)}`,
      data: { productName, supermarketName },
    },
    trigger: null, // immediate
  })
}

export function useNotificationListener(onReceive: (n: Notifications.Notification) => void) {
  useEffect(() => {
    const sub = Notifications.addNotificationReceivedListener(onReceive)
    return () => sub.remove()
  }, [onReceive])
}
