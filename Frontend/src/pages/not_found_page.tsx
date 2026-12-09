import { FileQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/empty_state'
import { getButtonClasses } from '../utils/button_styles'

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={FileQuestion}
      title="Page tidak ditemukan"
      description="Page yang Anda cari tidak tersedia."
      action={
        <Link to="/" className={getButtonClasses('primary')}>
          Kembali ke toko
        </Link>
      }
    />
  )
}
