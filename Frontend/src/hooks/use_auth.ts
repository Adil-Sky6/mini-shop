import { useContext } from 'react'
import { AuthContext } from '../contexts/auth_context'
import type { AuthContextValue } from '../contexts/auth_context'

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
