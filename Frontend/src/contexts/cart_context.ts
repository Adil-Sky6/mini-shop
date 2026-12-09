import { createContext } from 'react'
import type { CartItem, Product } from '../types'

export interface AddToCartResult {
  success: boolean
  message?: string
}

export interface CartContextValue {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  addItem: (product: Product, quantity: number) => AddToCartResult
  updateQuantity: (productId: number, quantity: number) => void
  removeItem: (productId: number) => void
  clearCart: () => void
  // Cocokkan cart dengan data terbaru di server, mengembalikan daftar pemberitahuan
  syncWithServer: () => Promise<string[]>
}

export const CartContext = createContext<CartContextValue | null>(null)
