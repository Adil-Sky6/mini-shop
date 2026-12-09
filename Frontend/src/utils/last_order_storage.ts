import type { Order } from '../types'

const LAST_ORDER_KEY = 'minishop_last_order'

// Disimpan di sessionStorage supaya halaman success tetap tampil setelah refresh
export function saveLastOrder(order: Order): void {
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order))
  } catch {
    // Abaikan, halaman success akan mengarahkan ke katalog
  }
}

export function loadLastOrder(): Order | null {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_KEY)
    return raw ? (JSON.parse(raw) as Order) : null
  } catch {
    return null
  }
}
