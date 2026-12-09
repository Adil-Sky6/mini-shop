import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { getButtonClasses } from '../utils/button_styles'
import type { ButtonVariant } from '../utils/button_styles'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  isLoading?: boolean
}

export function Button({
  variant = 'primary',
  isLoading = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClasses(variant, className)}
      disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
