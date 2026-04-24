import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useShoppingStore } from '../src/store/shoppingStore'
import { requestNotificationPermission } from '../src/hooks/useNotifications'

const queryClient = new QueryClient()

export default function RootLayout() {
  const loadCachedResult = useShoppingStore(s => s.loadCachedResult)

  useEffect(() => {
    loadCachedResult()
    requestNotificationPermission()
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  )
}
