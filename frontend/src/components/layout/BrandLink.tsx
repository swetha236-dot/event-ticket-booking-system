import { Link } from 'react-router-dom'

interface BrandLinkProps {
  to: string
  label?: string
}

export function BrandLink({ label = 'Event Ticket Booking', to }: BrandLinkProps) {
  return (
    <Link aria-label={`${label} home`} className="brand" to={to}>
      <span aria-hidden="true" className="brand__mark">
        <svg fill="none" viewBox="0 0 24 24">
          <rect
            height="14"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.7"
            width="18"
            x="3"
            y="5"
          />
          <path
            d="M15.5 5v14M12.5 9.25h1.5m-1.5 2.75h1.5m-1.5 2.75h1.5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.7"
          />
          <path
            d="m7.6 12 1.3 1.3 2.7-3"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      </span>
      <span>{label}</span>
    </Link>
  )
}
