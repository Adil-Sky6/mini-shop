import type { ItemResponse, Paginated, Product, ProductQuery } from '../types'
import { apiClient } from './api_client'

export async function fetchProducts(
  query: ProductQuery,
  signal?: AbortSignal,
): Promise<Paginated<Product>> {
  const { data } = await apiClient.get<Paginated<Product>>('/products', {
    params: {
      search: query.search || undefined,
      category: query.category || undefined,
      sort: query.sort || undefined,
      page: query.page,
      per_page: query.perPage,
    },
    signal,
  })
  return data
}

export async function fetchProduct(
  id: number | string,
  signal?: AbortSignal,
): Promise<Product> {
  const { data } = await apiClient.get<ItemResponse<Product>>(`/products/${id}`, {
    signal,
  })
  return data.data
}
