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
const DEMO_CREDENTIALS = {
  email: 'admin@minishop.test',
  password: 'Admin@12345',
}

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
    errors.email = 'Mohon isi email Anda.'
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Masukkan alamat email yang benar.'
  }
  if (!password) {
    errors.password = 'Mohon isi kata sandi Anda.'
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
    return <FullPageLoader label="Memeriksa sesi Anda" />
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
      toast.success('Berhasil masuk')
      navigate(redirectPath, { replace: true })
    } catch (error) {
      setErrors(getValidationErrors(error))
      setPassword('')
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  function fillDemoCredentials() {
    setEmail(DEMO_CREDENTIALS.email)
    setPassword(DEMO_CREDENTIALS.password)
    setErrors({})
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface shadow-sm lg:min-h-[min(44rem,calc(100svh-5rem))] lg:grid-cols-[1fr_0.92fr]">
        <section className="flex flex-col justify-between bg-secondary px-6 py-7 text-white sm:px-10 sm:py-9 lg:px-12 lg:py-11">
          <div>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-3 rounded-lg pr-3 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                <Lock className="size-5" aria-hidden="true" />
              </span>
              MiniShop
            </Link>

            <p className="mt-12 text-sm font-medium text-blue-300 sm:mt-16">
              Area pengelolaan toko
            </p>
            <h1 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Kelola toko Anda dari satu tempat.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">
              Update product details and stock, then review orders from the same
              workspace.
            </p>

            <div className="mt-10 max-w-md border-t border-white/15">
              <div className="border-b border-white/15 py-4 sm:py-5">
                <h2 className="text-sm font-semibold text-white">Produk dan stok</h2>
                <p className="mt-1 text-sm leading-6 text-slate-300">
                  Tambahkan produk, ubah informasinya, dan perbarui stok.
                </p>
              </div>
              <div className="py-4 sm:py-5">
                <h2 className="text-sm font-semibold text-white">Pesanan</h2>
                <p className="mt-1 text-sm leading-6 text-slate-300">
                  Periksa total dan rincian setiap pesanan.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-10 text-xs text-slate-400">Area admin MiniShop</p>
        </section>

        <section className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-10 lg:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-7">
              <p className="text-sm font-medium text-primary">Selamat datang kembali</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-secondary">
                Masuk ke MiniShop
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Masuk dengan email dan kata sandi admin Anda.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  placeholder="admin@minishop.test"
                  className={INPUT_CLASSES}
                />
                {errors.email && (
                  <p id="email-error" className="text-sm text-danger" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="text-sm font-medium text-secondary">
                  Kata sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    placeholder="Masukkan kata sandi"
                    className={`${INPUT_CLASSES} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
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
                  <p id="password-error" className="text-sm text-danger" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>

              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="size-4 rounded border-line accent-primary"
                />
                Tetap masuk di perangkat ini
              </label>

              <Button type="submit" className="w-full" isLoading={isSubmitting}>
                Masuk
              </Button>
            </form>

            {import.meta.env.DEV && (
              <section className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-secondary">Akun contoh</h3>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      Uses the default seeder account. Custom ADMIN_EMAIL and
                      ADMIN_PASSWORD values override it.
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    className="px-3"
                    onClick={fillDemoCredentials}
                  >
                    Isi otomatis
                  </Button>
                </div>
                <dl className="mt-4 grid gap-3 border-t border-blue-200 pt-3 text-sm sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">Email</dt>
                    <dd className="mt-1 break-all font-medium text-secondary">
                      {DEMO_CREDENTIALS.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Kata sandi</dt>
                    <dd className="mt-1 font-medium text-secondary">
                      {DEMO_CREDENTIALS.password}
                    </dd>
                  </div>
                </dl>
              </section>
            )}

            <Link
              to="/"
              className="mt-7 inline-flex min-h-11 items-center rounded-lg text-sm font-medium text-muted transition-colors hover:text-secondary focus-visible:outline-2 focus-visible:outline-primary"
            >
              Kembali ke toko
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
