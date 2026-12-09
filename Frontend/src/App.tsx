import { ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { apiClient } from './services/api_client'

type ApiStatus = 'checking' | 'online' | 'offline'

// Halaman sementara untuk memastikan setup frontend dan koneksi API
export default function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking')

  useEffect(() => {
    apiClient
      .get('/categories')
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'))
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <ShoppingBag className="size-10 text-primary" />
      <h1 className="text-2xl font-semibold text-secondary">MiniShop</h1>
      <p className="text-sm text-muted">
        Backend API: {apiStatus === 'checking' ? 'memeriksa...' : apiStatus}
      </p>
    </main>
  )
}
