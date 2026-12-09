import { useContext } from 'react'
import { CartContext } from '../contexts/cart_context'
import type { CartContextValue } from '../contexts/cart_context'

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return context
}
