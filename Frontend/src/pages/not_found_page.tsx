import { FileQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/empty_state'
import { getButtonClasses } from '../utils/button_styles'

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={FileQuestion}
      title="Page not found"
      description="The page you are looking for does not exist."
      action={
        <Link to="/" className={getButtonClasses('primary')}>
          Back to shop
        </Link>
      }
    />
  )
}
