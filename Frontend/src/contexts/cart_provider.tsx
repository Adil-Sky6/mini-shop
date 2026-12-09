import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import type { ReactNode } from 'react'
import { fetchProduct } from '../services/product_service'
import type { CartItem, Product } from '../types'
import { isNotFoundError } from '../utils/api_error'
import { loadCart, saveCart } from '../utils/cart_storage'
import { CartContext } from './cart_context'
import type { AddToCartResult, CartContextValue } from './cart_context'

const MIN_QUANTITY = 1

type CartAction =
  | { type: 'add'; item: CartItem }
  | { type: 'set_quantity'; productId: number; quantity: number }
  | { type: 'remove'; productId: number }
  | { type: 'clear' }
  | { type: 'replace'; items: CartItem[] }

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      const exists = items.some((item) => item.productId === action.item.productId)
      if (!exists) {
        return [...items, action.item]
      }
      // Product sama: tambah quantity dan perbarui snapshot harga serta stok
      return items.map((item) =>
        item.productId === action.item.productId
          ? { ...action.item, quantity: item.quantity + action.item.quantity }
          : item,
      )
    }
    case 'set_quantity':
      return items.map((item) =>
        item.productId === action.productId
          ? {
              ...item,
              quantity: Math.min(Math.max(action.quantity, MIN_QUANTITY), item.stock),
            }
          : item,
      )
    case 'remove':
      return items.filter((item) => item.productId !== action.productId)
    case 'clear':
      return []
    case 'replace':
      return action.items
  }
}

function toCartItem(product: Product, quantity: number): CartItem {
  return {
    productId: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    stock: product.stock,
    quantity,
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart)

  // Simpan ke localStorage setiap cart berubah
  useEffect(() => {
    saveCart(items)
  }, [items])

  const itemsRef = useRef(items)
  useEffect(() => {
    itemsRef.current = items
  }, [items])

  const addItem = useCallback(
    (product: Product, quantity: number): AddToCartResult => {
      if (product.stock <= 0) {
        return { success: false, message: `${product.name} sedang habis.` }
      }

      const inCart = items.find((item) => item.productId === product.id)?.quantity ?? 0
      if (quantity < MIN_QUANTITY) {
        return { success: false, message: 'Pilih jumlah barang minimal 1.' }
      }
      if (inCart + quantity > product.stock) {
        const available = Math.max(product.stock - inCart, 0)
        return {
          success: false,
          message: `Stok ${product.name} yang masih bisa ditambahkan hanya ${available}.`,
        }
      }

      dispatch({ type: 'add', item: toCartItem(product, quantity) })
      return { success: true }
    },
    [items],
  )

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    dispatch({ type: 'set_quantity', productId, quantity })
  }, [])

  const removeItem = useCallback((productId: number) => {
    dispatch({ type: 'remove', productId })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: 'clear' })
  }, [])

  const syncWithServer = useCallback(async (): Promise<string[]> => {
    const current = itemsRef.current
    if (current.length === 0) {
      return []
    }

    const results = await Promise.allSettled(
      current.map((item) => fetchProduct(item.productId)),
    )
    const notices: string[] = []
    const nextItems: CartItem[] = []

    results.forEach((result, index) => {
      const item = current[index]

      if (result.status === 'rejected') {
        if (isNotFoundError(result.reason)) {
          notices.push(`${item.name} sudah tidak tersedia dan dihapus dari keranjang.`)
        } else {
          // Gagal konek: pertahankan item, backend tetap memvalidasi saat checkout
          nextItems.push(item)
        }
        return
      }

      const product = result.value
      if (product.stock <= 0) {
        notices.push(`${product.name} sedang habis dan dihapus dari keranjang.`)
        return
      }

      const quantity = Math.min(item.quantity, product.stock)
      if (quantity < item.quantity) {
        notices.push(
          `Jumlah ${product.name} dikurangi menjadi ${quantity} sesuai stok yang tersedia.`,
        )
      }
      if (product.price !== item.price) {
        notices.push(`Harga ${product.name} berubah. Periksa kembali total belanja Anda.`)
      }
      nextItems.push(toCartItem(product, quantity))
    })

    dispatch({ type: 'replace', items: nextItems })
    return notices
  }, [])

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    // subtotal = price x quantity, total = jumlah semua subtotal
    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    return {
      items,
      totalItems,
      totalPrice,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncWithServer,
    }
  }, [items, addItem, updateQuantity, removeItem, clearCart, syncWithServer])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
