import type { CheckoutItemPayload, ItemResponse, Order } from '../types'
import { apiClient } from './api_client'

// Hanya kirim product_id dan quantity, harga dihitung ulang oleh backend
export async function createOrder(items: CheckoutItemPayload[]): Promise<Order> {
  const { data } = await apiClient.post<ItemResponse<Order>>('/orders', { items })
  return data.data
}
