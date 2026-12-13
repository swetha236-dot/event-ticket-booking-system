import { Link } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'

function CalendarArtwork() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 240 190">
      <path
        d="M43 32.5A13.5 13.5 0 0 1 56.5 19h127A13.5 13.5 0 0 1 197 32.5v125a13.5 13.5 0 0 1-13.5 13.5h-127A13.5 13.5 0 0 1 43 157.5v-125Z"
        fill="white"
        stroke="#ddd9ff"
        strokeWidth="3"
      />
      <path d="M43 58h154" stroke="#ddd9ff" strokeWidth="3" />
      <path
        d="M76 17v22m88-22v22"
        stroke="#5146e5"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <path
        d="M69 83h20m18 0h20m18 0h20M69 105h20m18 0h20m18 0h20M69 127h20m18 0h20"
        stroke="#b9b4f7"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <path
        d="m148 127 11 11 22-25"
        stroke="#5146e5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="8"
      />
      <circle cx="200" cy="34" r="20" fill="#edeaff" />
      <path
        d="M200 25v10m0 7h.01"
        stroke="#5146e5"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  )
}

export function EventsPage() {
  return (
    <section aria-labelledby="events-title" className="page-section">
      <p className="eyebrow">MAKE ROOM FOR SOMETHING MEMORABLE</p>
      <h1 className="page-title" id="events-title">
        Find something to look forward to.
      </h1>
      <p className="page-description">
        Discover upcoming events, explore the details, and make your next day
        out one to remember.
      </p>

      <Card className="discovery-hero">
        <div className="discovery-hero__copy">
          <Badge tone="neutral">Your next experience starts here</Badge>
          <h2 className="discovery-hero__title">
            Good plans start with a great event.
          </h2>
          <p className="discovery-hero__text">
            Browse upcoming events and find the one that feels right for you.
          </p>
          <a className="button button--primary" href="#upcoming-events">
            Explore upcoming events
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="discovery-hero__art">
          <CalendarArtwork />
        </div>
      </Card>

      <section
        aria-labelledby="upcoming-events"
        className="content-section"
      >
        <div className="section-heading">
          <div>
            <h2 id="upcoming-events">Upcoming events</h2>
            <p>Find an experience to add to your calendar.</p>
          </div>
        </div>
        <Card className="empty-state">
          <div>
            <span aria-hidden="true" className="empty-state__icon">
              <svg fill="none" viewBox="0 0 24 24">
                <path
                  d="M7 3.75v3m10-3v3M4.75 9.25h14.5m-13-4h11.5a1.5 1.5 0 0 1 1.5 1.5v11.5a1.5 1.5 0 0 1-1.5 1.5H6.25a1.5 1.5 0 0 1-1.5-1.5V6.75a1.5 1.5 0 0 1 1.5-1.5Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.6"
                />
                <path
                  d="M8 13h3m2 0h3m-8 3h3"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.6"
                />
              </svg>
            </span>
            <h3>Event discovery is coming next</h3>
            <p>
              This space is ready for upcoming events from the booking service.
              No sample events are shown.
            </p>
            <Link className="button button--secondary mt-5" to="/my-bookings">
              View my bookings
            </Link>
          </div>
        </Card>
      </section>
    </section>
  )
}
