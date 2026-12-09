const TOKEN_KEY = 'minishop_admin_token'

// Remember me: localStorage bertahan setelah browser ditutup, sessionStorage hilang saat tab ditutup
export function saveToken(token: string, remember: boolean): void {
  clearToken()
  try {
    const storage = remember ? localStorage : sessionStorage
    storage.setItem(TOKEN_KEY, token)
  } catch {
    // Storage diblokir, user perlu login ulang setelah refresh
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

// Selalu bersihkan kedua storage supaya tidak ada token tersisa
export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // Abaikan
  }
}
