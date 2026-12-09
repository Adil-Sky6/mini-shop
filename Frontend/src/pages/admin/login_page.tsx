import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../../components/button'
import { FullPageLoader } from '../../components/full_page_loader'
import { useAuth } from '../../hooks/use_auth'
import { getErrorMessage, getValidationErrors } from '../../utils/api_error'
import { INPUT_CLASSES } from '../../utils/button_styles'

const DEFAULT_REDIRECT = '/admin'
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/

interface FieldErrors {
  email?: string
  password?: string
}

// Hanya izinkan redirect ke halaman admin lain, bukan ke alamat sembarang
function getRedirectPath(state: unknown): string {
  const from = (state as { from?: { pathname?: string } } | null)?.from?.pathname
  if (from && from.startsWith('/admin') && from !== '/admin/login') {
    return from
  }
  return DEFAULT_REDIRECT
}

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!email.trim()) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (!password) {
    errors.password = 'Password is required.'
  }
  return errors
}

export default function AdminLoginPage() {
  const { status, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectPath = getRedirectPath(location.state)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (status === 'checking') {
    return <FullPageLoader label="Checking your session" />
  }

  if (status === 'authenticated') {
    return <Navigate to={redirectPath} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSubmitting) {
      return
    }

    const validationErrors = validate(email, password)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      await login({ email: email.trim(), password, remember })
      toast.success('Signed in')
      navigate(redirectPath, { replace: true })
    } catch (error) {
      setErrors(getValidationErrors(error))
      setPassword('')
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-white">
            <Lock className="size-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-secondary">MiniShop Admin</h1>
          <p className="mt-1 text-sm text-muted">
            Sign in to manage products and orders.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-xl border border-line bg-surface p-6 shadow-sm"
        >
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-secondary">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(errors.email)}
              className={INPUT_CLASSES}
            />
            {errors.email && (
              <p className="text-sm text-danger" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium text-secondary">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(errors.password)}
                className={`${INPUT_CLASSES} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-danger" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="size-4 rounded border-line accent-primary"
            />
            Keep me signed in on this device
          </label>

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Sign in
          </Button>
        </form>

        <p className="text-center text-sm">
          <Link to="/" className="text-muted transition-colors hover:text-ink">
            Back to store
          </Link>
        </p>
      </div>
    </div>
  )
}
