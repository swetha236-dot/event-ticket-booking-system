import { useState } from 'react'
import type { EventCategory } from '../types/event'
import { EventCategoryIcon } from './EventCategoryIcon'
import './EventImage.css'

const getCategoryArtwork = (category: EventCategory = 'community') =>
  `/event-art/${category}.svg`

export function EventImage({
  category = 'community',
  src,
  alt,
  className = '',
  loading = 'lazy',
}: {
  category?: EventCategory
  src?: string
  alt: string
  className?: string
  loading?: 'eager' | 'lazy'
}) {
  const fallback = getCategoryArtwork(category)
  const [imageSrc, setImageSrc] = useState(src || fallback)
  const [fallbackFailed, setFallbackFailed] = useState(false)

  return (
    <div
      className={`event-image${className ? ` ${className}` : ''}`}
      data-category={category}
    >
      {fallbackFailed ? (
        <div
          aria-label={`${alt}. Category illustration fallback.`}
          className="event-image__generated-fallback"
          role="img"
        >
          <EventCategoryIcon className="event-image__fallback-icon" category={category} />
          <span>{category.replaceAll('-', ' ')} event artwork</span>
        </div>
      ) : (
        <img
          alt={alt}
          decoding="async"
          loading={loading}
          onError={() => {
            if (imageSrc !== fallback) {
              setImageSrc(fallback)
              return
            }
            setFallbackFailed(true)
          }}
          src={imageSrc}
        />
      )}
    </div>
  )
}
