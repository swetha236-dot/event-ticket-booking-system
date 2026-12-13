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
          <path
            d="M4 8.25A2.25 2.25 0 0 0 6.25 6h11.5A2.25 2.25 0 0 0 20 8.25v1.5a2.25 2.25 0 0 0 0 4.5v1.5A2.25 2.25 0 0 0 17.75 18h-11.5A2.25 2.25 0 0 0 4 15.75v-1.5a2.25 2.25 0 0 0 0-4.5v-1.5Z"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
          <path
            d="M12 8.25v1.5m0 2.25v1.5m0 2.25v.25"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.7"
          />
        </svg>
      </span>
      <span>{label}</span>
    </Link>
  )
}
