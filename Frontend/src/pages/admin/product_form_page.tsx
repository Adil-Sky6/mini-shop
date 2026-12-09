import { ArrowLeft, PackageX } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState } from '../../components/error_state'
import { EmptyState } from '../../components/empty_state'
import { ProductForm } from '../../components/product_form'
import { useRequest } from '../../hooks/use_request'
import {
  createProduct,
  fetchAdminProduct,
  updateProduct,
} from '../../services/admin_service'
import { fetchCategories } from '../../services/category_service'
import type { ProductPayload } from '../../types'
import { isNotFoundError } from '../../utils/api_error'
import { getButtonClasses } from '../../utils/button_styles'

// Dipakai untuk tambah (/admin/products/new) dan edit (/admin/products/:id/edit)
export default function AdminProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)
  const [reloadKey, setReloadKey] = useState(0)

  const categories = useRequest(`form-categories|${reloadKey}`, (signal) =>
    fetchCategories(signal),
  )
  const product = useRequest(`form-product|${id ?? 'new'}|${reloadKey}`, (signal) =>
    id ? fetchAdminProduct(id, signal) : Promise.resolve(null),
  )

  async function handleSubmit(payload: ProductPayload) {
    if (id) {
      await updateProduct(Number(id), payload)
      toast.success('Product updated')
    } else {
      await createProduct(payload)
      toast.success('Product created')
    }
    navigate('/admin/products')
  }

  function renderContent() {
    if (categories.status === 'loading' || product.status === 'loading') {
      return (
        <div className="animate-pulse space-y-4" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-11 rounded bg-slate-100" />
          ))}
        </div>
      )
    }

    if (product.status === 'error' && isNotFoundError(product.error)) {
      return (
        <EmptyState
          icon={PackageX}
          title="Product not found"
          description="This product may have been deleted."
          action={
            <Link to="/admin/products" className={getButtonClasses('primary')}>
              Back to products
            </Link>
          }
        />
      )
    }

    if (categories.status === 'error') {
      return (
        <ErrorState
          message={categories.message}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      )
    }

    if (product.status === 'error') {
      return (
        <ErrorState
          message={product.message}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      )
    }

    return (
      <ProductForm
        categories={categories.data}
        initialProduct={product.data ?? undefined}
        submitLabel={isEditing ? 'Save changes' : 'Create product'}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/admin/products')}
      />
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to products
      </Link>

      <h1 className="text-2xl font-semibold text-secondary">
        {isEditing ? 'Edit product' : 'Add product'}
      </h1>

      <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        {renderContent()}
      </div>
    </div>
  )
}
