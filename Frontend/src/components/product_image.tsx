import { ImageOff } from 'lucide-react'
import { useState } from 'react'

interface ProductImageProps {
  src: string | null
  alt: string
  className?: string
}

// Tampilkan placeholder kalau gambar kosong atau gagal dimuat
export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const hasFailed = !src || failedSrc === src

  if (hasFailed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-muted ${className}`}
        role="img"
        aria-label={`${alt} (image unavailable)`}
      >
        <ImageOff className="size-8" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={`bg-slate-100 object-cover ${className}`}
    />
  )
}
