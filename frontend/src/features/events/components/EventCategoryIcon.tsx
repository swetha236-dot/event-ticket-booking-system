import type { ReactNode } from 'react'
import type { EventCategory } from '../types/event'

const iconContent: Record<EventCategory, ReactNode> = {
  music: (
    <>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </>
  ),
  festivals: (
    <>
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14ZM5 3l.7 1.8L7.5 5.5l-1.8.7L5 8l-.7-1.8-1.8-.7 1.8-.7L5 3Z" />
    </>
  ),
  technology: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </>
  ),
  workshops: (
    <>
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M6 11v5c3.5 3 8.5 3 12 0v-5m4-2v6" />
    </>
  ),
  sports: (
    <>
      <path d="M8 4h8v4a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v4m-4 3h8m-7-3h6" />
    </>
  ),
  art: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.4-3.4 1.4 1.4 0 0 1 1-2.4H18a3 3 0 0 0 3-3c0-5.1-4-9.2-9-9.2Z" />
      <circle cx="7.5" cy="10" r="1" />
      <circle cx="11" cy="7" r="1" />
      <circle cx="16" cy="9" r="1" />
    </>
  ),
  food: (
    <>
      <path d="M7 3v7m-3-7v4a3 3 0 0 0 6 0V3m-3 7v11m10-18v18m0-18c-2 2-3 5-3 8h3" />
    </>
  ),
  business: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V4h8v3m-13 5h18m-11 0v2h4v-2" />
    </>
  ),
  education: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Zm0 13A2.5 2.5 0 0 1 6.5 16H20M8 7h8m-8 4h7" />
    </>
  ),
  comedy: (
    <>
      <path d="M4 5h7v7a4 4 0 0 1-7 0V5Zm9 0h7v7a4 4 0 0 1-7 0V5Z" />
      <path d="M6.5 9h.1m3 0h.1m2.8 0h.1m3 0h.1M7 13h2m5-2c.7 1 1.7 1.5 3 1.5" />
    </>
  ),
  travel: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  community: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20v-1a6 6 0 0 1 12 0v1m2-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 5v1" />
    </>
  ),
}

export function EventCategoryIcon({
  category = 'community',
  className,
}: {
  category?: EventCategory
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {iconContent[category]}
    </svg>
  )
}
