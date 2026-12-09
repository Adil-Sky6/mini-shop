import axios, { isAxiosError } from 'axios'
import { getToken } from '../utils/auth_storage'

// Pakai || bukan ??, supaya VITE_API_URL yang kosong di .env tetap jatuh ke /api
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const ADMIN_PATH_PREFIX = '/admin'
const LOGIN_PATH = '/admin/login'

// Semua request lewat satu instance supaya baseURL dan header seragam
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
})

function isProtectedAdminUrl(url: string | undefined): boolean {
  return Boolean(url?.startsWith(ADMIN_PATH_PREFIX)) && url !== LOGIN_PATH
}

// Token hanya dikirim ke endpoint admin
apiClient.interceptors.request.use((config) => {
  const token = getToken()
  if (token && isProtectedAdminUrl(config.url)) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let unauthorizedHandler: (() => void) | null = null

// AuthProvider mendaftarkan fungsi ini untuk menangani token expired atau tidak valid
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      isAxiosError(error) &&
      error.response?.status === 401 &&
      isProtectedAdminUrl(error.config?.url)
    ) {
      unauthorizedHandler?.()
    }
    return Promise.reject(error)
  },
)
