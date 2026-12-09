import { useState } from 'react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import type { Category, Product, ProductPayload } from '../types'
import { getErrorMessage, getValidationErrors } from '../utils/api_error'
import { INPUT_CLASSES } from '../utils/button_styles'
import { Button } from './button'
import { ProductImage } from './product_image'

interface ProductFormProps {
  categories: Category[]
  initialProduct?: Product
  submitLabel: string
  onSubmit: (payload: ProductPayload) => Promise<void>
  onCancel: () => void
}

interface FormValues {
  categoryId: string
  name: string
  description: string
  price: string
  image: string
  stock: string
}

type FormErrors = Partial<Record<keyof ProductPayload, string>>

const NAME_MAX_LENGTH = 150
const DESCRIPTION_MAX_LENGTH = 5000

function toFormValues(product?: Product): FormValues {
  return {
    categoryId: product?.category ? String(product.category.id) : '',
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    image: product?.image ?? '',
    stock: product ? String(product.stock) : '',
  }
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

// Validasi di frontend untuk feedback cepat, backend tetap memvalidasi ulang
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.categoryId) {
    errors.category_id = 'Pilih kategori produk.'
  }

  const name = values.name.trim()
  if (!name) {
    errors.name = 'Mohon isi nama produk.'
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.name = `Nama produk maksimal ${NAME_MAX_LENGTH} karakter.`
  }

  if (values.price.trim() === '' || Number.isNaN(Number(values.price))) {
    errors.price = 'Masukkan harga dengan angka yang benar.'
  } else if (Number(values.price) < 0) {
    errors.price = 'Harga tidak boleh kurang dari 0.'
  }

  const stock = Number(values.stock)
  if (values.stock.trim() === '' || !Number.isInteger(stock)) {
    errors.stock = 'Masukkan stok dengan angka bulat.'
  } else if (stock < 0) {
    errors.stock = 'Stok tidak boleh kurang dari 0.'
  }

  if (values.image.trim() && !isValidUrl(values.image.trim())) {
    errors.image = 'Masukkan tautan gambar yang diawali http:// atau https://.'
  }

  if (values.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Deskripsi maksimal ${DESCRIPTION_MAX_LENGTH} karakter.`
  }

  return errors
}

interface FieldProps {
  label: string
  htmlFor: string
  error?: string
  children: React.ReactNode
}

function Field({ label, htmlFor, error, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-secondary">
        {label}
      </label>
      {children}
      {error && (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function ProductForm({
  categories,
  initialProduct,
  submitLabel,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [values, setValues] = useState<FormValues>(() => toFormValues(initialProduct))
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSubmitting) {
      return
    }

    const validationErrors = validate(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        category_id: Number(values.categoryId),
        name: values.name.trim(),
        description: values.description.trim() || null,
        price: Number(values.price),
        image: values.image.trim() || null,
        stock: Number(values.stock),
      })
    } catch (error) {
      // Tampilkan error validasi dari backend di field yang sesuai
      setErrors(getValidationErrors(error) as FormErrors)
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Nama produk" htmlFor="name" error={errors.name}>
        <input
          id="name"
          type="text"
          value={values.name}
          onChange={(event) => handleChange('name', event.target.value)}
          className={INPUT_CLASSES}
          maxLength={NAME_MAX_LENGTH}
        />
      </Field>

      <Field label="Kategori" htmlFor="category" error={errors.category_id}>
        <select
          id="category"
          value={values.categoryId}
          onChange={(event) => handleChange('categoryId', event.target.value)}
          className={INPUT_CLASSES}
        >
          <option value="">Pilih kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Harga (IDR)" htmlFor="price" error={errors.price}>
          <input
            id="price"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            value={values.price}
            onChange={(event) => handleChange('price', event.target.value)}
            className={INPUT_CLASSES}
          />
        </Field>

        <Field label="Stok" htmlFor="stock" error={errors.stock}>
          <input
            id="stock"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={values.stock}
            onChange={(event) => handleChange('stock', event.target.value)}
            className={INPUT_CLASSES}
          />
        </Field>
      </div>

      <Field label="Tautan gambar" htmlFor="image" error={errors.image}>
        <input
          id="image"
          type="url"
          value={values.image}
          onChange={(event) => handleChange('image', event.target.value)}
          placeholder="https://"
          className={INPUT_CLASSES}
        />
        {values.image.trim() && isValidUrl(values.image.trim()) && (
          <ProductImage
            src={values.image.trim()}
            alt="Pratinjau gambar"
            className="mt-2 size-28 rounded-lg border border-line"
          />
        )}
      </Field>

      <Field label="Deskripsi" htmlFor="description" error={errors.description}>
        <textarea
          id="description"
          rows={5}
          value={values.description}
          onChange={(event) => handleChange('description', event.target.value)}
          className={INPUT_CLASSES}
        />
      </Field>

      <div className="flex justify-end gap-2 border-t border-line pt-5">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
