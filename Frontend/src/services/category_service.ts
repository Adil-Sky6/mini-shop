import type { Category } from '../types'
import { apiClient } from './api_client'

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  const { data } = await apiClient.get<{ data: Category[] }>('/categories', { signal })
  return data.data
}
