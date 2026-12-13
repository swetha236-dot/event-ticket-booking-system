import { Link } from 'react-router-dom'
import { Card } from '../../../components/ui/Card'

export function MyBookingsPage() {
  return (
    <section aria-labelledby="bookings-title" className="page-section">
      <p className="eyebrow">YOUR PLANS</p>
      <h1 className="page-title" id="bookings-title">
        My bookings
      </h1>
      <p className="page-description">
        Keep your event plans and ticket details together in one place.
      </p>

      <Card className="empty-state mt-10">
        <div>
          <span aria-hidden="true" className="empty-state__icon">
            <svg fill="none" viewBox="0 0 24 24">
              <path
                d="M5 6.75A1.75 1.75 0 0 1 6.75 5h10.5A1.75 1.75 0 0 1 19 6.75v10.5A1.75 1.75 0 0 1 17.25 19H6.75A1.75 1.75 0 0 1 5 17.25V6.75Z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M8 9h8m-8 3h8m-8 3h4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.6"
              />
            </svg>
          </span>
          <h2>Your bookings will appear here</h2>
          <p>
            Once you book an event, you will be able to review your tickets and
            booking status here.
          </p>
          <Link className="button button--primary mt-5" to="/events">
            Discover events
          </Link>
        </div>
      </Card>
    </section>
  )
}
