import { Link } from 'react-router-dom'
import './AboutPage.css'

const questions = [
  {
    question: 'How do I book tickets?',
    answer:
      'Choose an upcoming event, select an available ticket quantity, and confirm the reservation. The booking appears in My Tickets after the event service confirms it.',
  },
  {
    question: 'Does EventBook take payment?',
    answer:
      'No payment processor is connected in this application. A confirmed booking records a reservation only; it does not collect money.',
  },
  {
    question: 'Can I cancel a booking?',
    answer:
      'Eligible confirmed bookings can be cancelled before the event starts. The booking page shows the current cancellation option and the service confirms the result.',
  },
  {
    question: 'Can I see events on a map?',
    answer:
      'The event service currently provides venue text but no geographic coordinates, so map markers are not available. You can search the location directory by venue or city text.',
  },
]

export function AboutPage() {
  return (
    <article aria-labelledby="about-title" className="about-page">
      <header className="about-hero">
        <p className="about-eyebrow">ABOUT EVENTBOOK</p>
        <h1 id="about-title">Make plans for moments that matter.</h1>
        <p>
          EventBook brings event discovery and ticket reservations together in
          one straightforward place—so it is easier to find something happening
          and make a plan.
        </p>
      </header>

      <section aria-labelledby="about-purpose-title" className="about-purpose">
        <div>
          <p className="about-eyebrow">OUR PURPOSE</p>
          <h2 id="about-purpose-title">A clearer way to find what’s on.</h2>
        </div>
        <p>
          We aim to make the practical parts of event planning easy to
          understand: what is happening, where it is, what tickets cost, and
          whether seats are available. Event information is shown from the
          event service, not invented activity or popularity metrics.
        </p>
      </section>

      <section aria-labelledby="about-process-title" className="about-process">
        <div className="about-process__heading">
          <p className="about-eyebrow">HOW IT WORKS</p>
          <h2 id="about-process-title">Discover. Reserve. Get ready.</h2>
        </div>
        <ol>
          <li>
            <span>01</span>
            <h3>Explore real listings</h3>
            <p>Browse events and inspect their published date, venue, and seats.</p>
          </li>
          <li>
            <span>02</span>
            <h3>Choose a quantity</h3>
            <p>Ticket limits use the availability returned by the event service.</p>
          </li>
          <li>
            <span>03</span>
            <h3>Keep track of your booking</h3>
            <p>Review booking details and eligible cancellation actions in My Tickets.</p>
          </li>
        </ol>
      </section>

      <section aria-labelledby="about-faq-title" className="about-faq">
        <p className="about-eyebrow">GOOD TO KNOW</p>
        <h2 id="about-faq-title">Frequently asked questions</h2>
        <div>
          {questions.map(({ answer, question }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="about-contact">
        <div>
          <p className="about-eyebrow">START EXPLORING</p>
          <h2>Your next event is one good search away.</h2>
        </div>
        <Link className="button button--primary" to="/events">
          Explore events <span aria-hidden="true">→</span>
        </Link>
      </section>

      <p className="about-page__contact-note">
        A support email or contact endpoint has not been configured for this
        application.
      </p>
    </article>
  )
}
