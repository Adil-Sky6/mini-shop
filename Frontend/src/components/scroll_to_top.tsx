import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Pindah halaman selalu mulai dari atas
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
