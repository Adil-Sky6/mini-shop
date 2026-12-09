import { isAxiosError, isCancel } from 'axios'

const NETWORK_ERROR_MESSAGE =
  'Cannot reach the server. Make sure the backend is running (php artisan serve) and try again.'
const UNKNOWN_ERROR_MESSAGE = 'Something went wrong. Please try again.'

// Ambil pesan error yang bisa ditampilkan ke user
export function getErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return UNKNOWN_ERROR_MESSAGE
  }

  if (!error.response) {
    return NETWORK_ERROR_MESSAGE
  }

  const data = error.response.data as { message?: string } | undefined
  if (data?.message) {
    return data.message
  }

  // Balasan tanpa pesan JSON biasanya bukan dari Laravel, jadi tampilkan request-nya
  const method = error.config?.method?.toUpperCase() ?? 'GET'
  const url = `${error.config?.baseURL ?? ''}${error.config?.url ?? ''}`
  return `Request failed (${error.response.status}) for ${method} ${url}. Check that the backend is running and VITE_BACKEND_URL points to it.`
}

// Ambil pesan pertama untuk setiap field dari error validasi Laravel (422)
export function getValidationErrors(error: unknown): Record<string, string> {
  if (!isAxiosError(error) || error.response?.status !== 422) {
    return {}
  }

  const errors =
    (error.response.data as { errors?: Record<string, string[]> } | undefined)?.errors ??
    {}

  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [field, messages[0]]),
  )
}

export function isRequestCancelled(error: unknown): boolean {
  return isCancel(error)
}

export function isNotFoundError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 404
}
