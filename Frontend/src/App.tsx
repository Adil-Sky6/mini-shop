import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { CartProvider } from './contexts/cart_provider'
import { AdminRoute } from './components/admin_route'
import { AdminArea } from './layouts/admin_area'
import { AdminLayout } from './layouts/admin_layout'
import { CustomerLayout } from './layouts/customer_layout'
import AdminDashboardPage from './pages/admin/dashboard_page'
import AdminLoginPage from './pages/admin/login_page'
import AdminOrderDetailPage from './pages/admin/order_detail_page'
import AdminOrdersPage from './pages/admin/orders_page'
import AdminProductFormPage from './pages/admin/product_form_page'
import AdminProductsPage from './pages/admin/products_page'
import CartPage from './pages/cart_page'
import CatalogPage from './pages/catalog_page'
import CheckoutPage from './pages/checkout_page'
import NotFoundPage from './pages/not_found_page'
import OrderSuccessPage from './pages/order_success_page'
import ProductDetailPage from './pages/product_detail_page'

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<CustomerLayout />}>
            <Route index element={<CatalogPage />} />
            <Route path="products/:id" element={<ProductDetailPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order-success" element={<OrderSuccessPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="admin" element={<AdminArea />}>
            <Route path="login" element={<AdminLoginPage />} />
            <Route element={<AdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="products/new" element={<AdminProductFormPage />} />
                <Route path="products/:id/edit" element={<AdminProductFormPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="orders/:id" element={<AdminOrderDetailPage />} />
              </Route>
            </Route>
          </Route>
        </Routes>
        <Toaster position="top-right" closeButton />
      </CartProvider>
    </BrowserRouter>
  )
}
