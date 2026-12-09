import type { AdminUser, ItemResponse, LoginCredentials, LoginResult } from '../types'
import { apiClient } from './api_client'

interface LoginResponse {
  user: AdminUser
  token: string
  expires_at: string
}

export async function loginAdmin(credentials: LoginCredentials): Promise<LoginResult> {
  const { data } = await apiClient.post<ItemResponse<LoginResponse>>(
    '/admin/login',
    credentials,
  )
  return { user: data.data.user, token: data.data.token, expiresAt: data.data.expires_at }
}

export async function fetchCurrentAdmin(signal?: AbortSignal): Promise<AdminUser> {
  const { data } = await apiClient.get<ItemResponse<AdminUser>>('/admin/me', { signal })
  return data.data
}

// Token dikirim eksplisit karena sisi klien sudah dibersihkan lebih dulu saat logout
export async function logoutAdmin(token: string): Promise<void> {
  await apiClient.post('/admin/logout', null, {
    headers: { Authorization: `Bearer ${token}` },
  })
}
