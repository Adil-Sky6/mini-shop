export interface Category {
  id: number
  name: string
  slug: string
}

export interface Product {
  id: number
  name: string
  slug: string
  description: string | null
  price: number
  image: string | null
  stock: number
  in_stock: boolean
  category: Category | null
  created_at: string | null
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ItemResponse<T> {
  data: T
}

export interface OrderItem {
  id: number
  product_id: number | null
  product_name: string
  price: number
  quantity: number
  subtotal: number
}

export interface Order {
  id: number
  order_number: string
  total_items: number
  total_price: number
  created_at: string | null
  items?: OrderItem[]
}

// Data cart disimpan di localStorage, jadi berisi snapshot produk
export interface CartItem {
  productId: number
  name: string
  price: number
  image: string | null
  stock: number
  quantity: number
}

export type ProductSort = 'latest' | 'price_asc' | 'price_desc'

export interface ProductQuery {
  search?: string
  category?: string
  sort?: ProductSort
  page?: number
  perPage?: number
}

export interface CheckoutItemPayload {
  product_id: number
  quantity: number
}

export interface DashboardData {
  total_products: number
  total_orders: number
  total_items_sold: number
  recent_orders: Order[]
}

// Body untuk tambah dan edit produk
export interface ProductPayload {
  category_id: number
  name: string
  description: string | null
  price: number
  image: string | null
  stock: number
}

export interface AdminUser {
  id: number
  name: string
  email: string
  role: string
}

export interface LoginCredentials {
  email: string
  password: string
  remember: boolean
}

export interface LoginResult {
  user: AdminUser
  token: string
  expiresAt: string
}
