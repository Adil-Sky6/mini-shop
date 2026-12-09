import { isAxiosError } from 'axios'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { setUnauthorizedHandler } from '../services/api_client'
import { fetchCurrentAdmin, loginAdmin, logoutAdmin } from '../services/auth_service'
import type { AdminUser, LoginCredentials } from '../types'
import { isRequestCancelled } from '../utils/api_error'
import { clearToken, getToken, saveToken } from '../utils/auth_storage'
import { AuthContext } from './auth_context'
import type { AuthContextValue, AuthStatus } from './auth_context'

interface AuthState {
  status: AuthStatus
  user: AdminUser | null
}

const SIGNED_OUT: AuthState = { status: 'unauthenticated', user: null }

export function AuthProvider({ children }: { children: ReactNode }) {
  // Tanpa token tersimpan tidak perlu memeriksa ke server
  const [state, setState] = useState<AuthState>(() =>
    getToken() ? { status: 'checking', user: null } : SIGNED_OUT,
  )

  // Verifikasi token yang tersimpan ke backend sebelum halaman admin ditampilkan
  useEffect(() => {
    if (!getToken()) {
      return
    }
    const controller = new AbortController()

    fetchCurrentAdmin(controller.signal)
      .then((user) => setState({ status: 'authenticated', user }))
      .catch((error: unknown) => {
        if (isRequestCancelled(error)) {
          return
        }
        const status = isAxiosError(error) ? error.response?.status : undefined
        if (status === 401 || status === 403) {
          clearToken()
        }
        setState(SIGNED_OUT)
      })

    return () => controller.abort()
  }, [])

  // Token expired atau dicabut: bersihkan sesi, ProtectedRoute akan mengarahkan ke login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearToken()
      setState(SIGNED_OUT)
      toast.error('Sesi admin Anda sudah berakhir. Silakan masuk kembali.')
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const result = await loginAdmin(credentials)
    saveToken(result.token, credentials.remember)
    setState({ status: 'authenticated', user: result.user })
  }, [])

  const logout = useCallback(async () => {
    const token = getToken()

    // Bersihkan sisi klien dulu, lalu minta backend menghapus token
    clearToken()
    setState(SIGNED_OUT)

    if (token) {
      try {
        await logoutAdmin(token)
      } catch {
        // Token mungkin sudah tidak valid, sisi klien sudah bersih
      }
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ status: state.status, user: state.user, login, logout }),
    [state, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
