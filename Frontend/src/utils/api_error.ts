import { isAxiosError, isCancel } from 'axios'

const NETWORK_ERROR_MESSAGE =
  'Koneksi sedang bermasalah. Periksa sambungan internet Anda, lalu coba lagi.'
const UNKNOWN_ERROR_MESSAGE = 'Maaf, terjadi kendala. Silakan coba lagi.'

const FIELD_LABELS: Record<string, string> = {
  category_id: 'kategori',
  description: 'deskripsi',
  email: 'email',
  image: 'tautan gambar',
  name: 'nama produk',
  password: 'kata sandi',
  price: 'harga',
  quantity: 'jumlah',
  stock: 'stok',
}

function labelForField(field: string): string {
  const key = field.split('.').at(-1) ?? field
  return FIELD_LABELS[key] ?? 'data'
}

function translateValidationMessage(field: string, message: string): string {
  if (!message.startsWith('The ') && !message.startsWith('This ')) {
    return message
  }

  const key = field.split('.').at(-1) ?? field
  const label = labelForField(field)
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes('required')) {
    return `Mohon isi ${label}.`
  }
  if (lowerMessage.includes('valid email')) {
    return 'Masukkan alamat email yang benar.'
  }
  if (lowerMessage.includes('valid url')) {
    return 'Masukkan tautan gambar yang diawali http:// atau https://.'
  }
  if (lowerMessage.includes('must be an integer')) {
    if (key === 'quantity') return 'Masukkan jumlah barang dengan angka bulat.'
    if (key === 'stock') return 'Masukkan stok dengan angka bulat.'
    return `Periksa kembali ${label}.`
  }
  if (lowerMessage.includes('must be a number') || lowerMessage.includes('numeric')) {
    return `Masukkan ${label} dengan angka.`
  }
  if (
    lowerMessage.includes('at least') ||
    lowerMessage.includes('greater than or equal')
  ) {
    if (key === 'quantity') return 'Quantity barang minimal 1.'
    return `${label[0].toUpperCase()}${label.slice(1)} tidak boleh kurang dari 0.`
  }
  if (lowerMessage.includes('greater than') || lowerMessage.includes('at most')) {
    if (key === 'name') return 'Nama produk maksimal 150 karakter.'
    if (key === 'description') return 'Deskripsi maksimal 5.000 karakter.'
    if (key === 'price') return 'Harga yang dimasukkan terlalu besar.'
    if (key === 'stock') return 'Quantity stok yang dimasukkan terlalu besar.'
    if (key === 'image') return 'Tautan gambar terlalu panjang.'
  }
  if (lowerMessage.includes('selected') || lowerMessage.includes('does not exist')) {
    return 'Pilihan kategori sudah tidak tersedia. Muat ulang halaman lalu pilih kategori lain.'
  }

  return `Periksa kembali ${label}.`
}

interface ApiErrorBody {
  message?: unknown
  errors?: Record<string, unknown>
}

function firstError(
  errors: Record<string, unknown> | undefined,
): { field: string; message: string } | undefined {
  if (!errors) return undefined

  for (const [field, value] of Object.entries(errors)) {
    const message = Array.isArray(value) ? value[0] : value
    if (typeof message === 'string') return { field, message }
  }
  return undefined
}

export function getErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return UNKNOWN_ERROR_MESSAGE
  }

  if (!error.response) {
    return NETWORK_ERROR_MESSAGE
  }

  const status = error.response.status
  const body = error.response.data as ApiErrorBody | undefined

  if (status === 401) {
    return 'Email atau kata sandi belum cocok. Periksa kembali, lalu coba lagi.'
  }
  if (status === 403) {
    return 'Akun Anda belum memiliki izin untuk melakukan tindakan ini.'
  }
  if (status === 404) {
    return 'Data yang dicari tidak ditemukan. Mungkin sudah dihapus.'
  }
  if (status === 422) {
    const errorEntry = firstError(body?.errors)
    if (errorEntry) {
      return translateValidationMessage(errorEntry.field, errorEntry.message)
    }
    return 'Periksa kembali data yang Anda masukkan, lalu coba lagi.'
  }
  if (status === 429) {
    return 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.'
  }
  if (status >= 500) {
    return 'Layanan sedang bermasalah. Silakan coba lagi beberapa saat lagi.'
  }

  return 'Permintaan belum dapat diproses. Periksa kembali, lalu coba lagi.'
}

export function getValidationErrors(error: unknown): Record<string, string> {
  if (!isAxiosError(error) || error.response?.status !== 422) {
    return {}
  }

  const errors = (error.response.data as ApiErrorBody | undefined)?.errors ?? {}

  return Object.fromEntries(
    Object.entries(errors).flatMap(([field, value]) => {
      const message = Array.isArray(value) ? value[0] : value
      return typeof message === 'string'
        ? [[field, translateValidationMessage(field, message)]]
        : []
    }),
  )
}

export function isRequestCancelled(error: unknown): boolean {
  return isCancel(error)
}

export function isNotFoundError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 404
}
