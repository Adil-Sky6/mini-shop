import type {
  DashboardData,
  ItemResponse,
  Order,
  Paginated,
  Product,
  ProductPayload,
  ProductQuery,
} from '../types'
import { apiClient } from './api_client'

export async function fetchDashboard(signal?: AbortSignal): Promise<DashboardData> {
  const { data } = await apiClient.get<ItemResponse<DashboardData>>('/admin/dashboard', {
    signal,
  })
  return data.data
}

export async function fetchAdminProducts(
  query: ProductQuery,
  signal?: AbortSignal,
): Promise<Paginated<Product>> {
  const { data } = await apiClient.get<Paginated<Product>>('/admin/products', {
    params: {
      search: query.search || undefined,
      category: query.category || undefined,
      page: query.page,
      per_page: query.perPage,
    },
    signal,
  })
  return data
}

export async function fetchAdminProduct(
  id: number | string,
  signal?: AbortSignal,
): Promise<Product> {
  const { data } = await apiClient.get<ItemResponse<Product>>(`/admin/products/${id}`, {
    signal,
  })
  return data.data
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const { data } = await apiClient.post<ItemResponse<Product>>('/admin/products', payload)
  return data.data
}

export async function updateProduct(
  id: number,
  payload: ProductPayload,
): Promise<Product> {
  const { data } = await apiClient.put<ItemResponse<Product>>(
    `/admin/products/${id}`,
    payload,
  )
  return data.data
}

export async function deleteProduct(id: number): Promise<void> {
  await apiClient.delete(`/admin/products/${id}`)
}

export async function fetchAdminOrders(
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<Paginated<Order>> {
  const { data } = await apiClient.get<Paginated<Order>>('/admin/orders', {
    params: { page, per_page: perPage },
    signal,
  })
  return data
}

export async function fetchAdminOrder(
  id: number | string,
  signal?: AbortSignal,
): Promise<Order> {
  const { data } = await apiClient.get<ItemResponse<Order>>(`/admin/orders/${id}`, {
    signal,
  })
  return data.data
}
