import axios from 'axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { useAuth } from '../../auth/context/useAuth'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { fetchEventById } from '../../events/services/eventApi'
import { getEventBookingUnavailableReason } from '../../events/utils/eventBookingAvailability'
import type { PublicEvent } from '../../events/types/event'
import { bookEventTickets } from '../services/bookingApi'
import type { BookTicketsResult } from '../types/booking'
import { TicketQuantitySelector } from '../components/TicketQuantitySelector'
import './TicketBookingPage.css'

const objectIdPattern = /^[a-f\d]{24}$/i

const eventDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'long',
  weekday: 'long',
  year: 'numeric',
})

const eventTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

function BookingBackLink({ eventId }: { eventId?: string }) {
  return (
    <Link
      className="ticket-booking__back"
      to={eventId ? `/events/${eventId}` : '/events'}
    >
      <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
        <path
          d="m12.5 4.5-6 5.5 6 5.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
      Cancel / Back
    </Link>
  )
}

function BookingState({
  title,
  message,
  eventId,
  retry,
}: {
  title: string
  message: string
  eventId?: string
  retry?: () => void
}) {
  return (
    <section
      aria-labelledby="ticket-booking-state-title"
      className="ticket-booking-state"
      role="alert"
    >
      <span aria-hidden="true" className="ticket-booking-state__symbol">
        !
      </span>
      <h1 id="ticket-booking-state-title">{title}</h1>
      <p>{message}</p>
      {retry && (
        <button
          className="ticket-booking-state__retry"
          onClick={retry}
          type="button"
        >
          Try again
        </button>
      )}
      <BookingBackLink eventId={eventId} />
    </section>
  )
}

function BookingSuccess({
  event,
  result,
}: {
  event: PublicEvent
  result: BookTicketsResult
}) {
  const eventDate = new Date(event.date)
  const { booking, availableSeats } = result

  return (
    <section
      aria-labelledby="booking-success-title"
      className="booking-success"
      role="status"
    >
      <span aria-hidden="true" className="booking-success__check">
        ✓
      </span>
      <p className="booking-success__eyebrow">YOUR TICKETS ARE CONFIRMED</p>
      <h1 id="booking-success-title">Booking confirmed</h1>
      <p className="booking-success__intro">
        Your booking was confirmed by the event service.
      </p>

      <div className="booking-success__ticket">
        <div className="booking-success__ticket-heading">
          <div>
            <p className="booking-success__label">EVENT</p>
            <h2>{event.title}</h2>
          </div>
          <Badge tone="success">{booking.status}</Badge>
        </div>
        <dl className="booking-success__facts">
          <div>
            <dt>Event date</dt>
            <dd>
              <time dateTime={event.date}>
                {eventDateFormatter.format(eventDate)}
              </time>
              <time dateTime={event.date}>
                {eventTimeFormatter.format(eventDate)}
              </time>
            </dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>{event.location}</dd>
          </div>
          <div>
            <dt>Tickets confirmed</dt>
            <dd>{booking.tickets}</dd>
          </div>
          <div>
            <dt>Seats remaining</dt>
            <dd>{availableSeats}</dd>
          </div>
          <div>
            <dt>Reservation total</dt>
            <dd>{booking.totalPrice === 0 ? 'Free' : booking.totalPrice}</dd>
          </div>
          <div className="booking-success__reference">
            <dt>Booking reference</dt>
            <dd>{booking.id}</dd>
          </div>
        </dl>
      </div>
      <p className="booking-success__notice">
        This confirms a reservation only. No payment has been processed.
      </p>

      <div className="booking-success__actions">
        <Link className="ticket-booking__submit" to={`/my-bookings/${booking.id}`}>
          View booking details
          <span aria-hidden="true">→</span>
        </Link>
        <Link className="booking-success__browse" to="/events">
          Browse more events
        </Link>
      </div>
    </section>
  )
}

export function TicketBookingPage() {
  const { eventId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logout } = useAuth()
  const isValidEventId = Boolean(eventId && objectIdPattern.test(eventId))
  const [ticketSelection, setTicketSelection] = useState<{
    eventId?: string
    availableSeats?: number
    quantity: number
  }>({ quantity: 1 })
  const [currentTime, setCurrentTime] = useState<number | null>(null)
  const [quantityErrorState, setQuantityErrorState] = useState<{
    eventId: string
    message: string
  } | null>(null)
  const submissionLock = useRef(false)
  const {
    data: event,
    error: eventError,
    isError: isEventError,
    isFetching: isEventFetching,
    isPending: isEventPending,
    dataUpdatedAt,
    refetch: refetchEvent,
  } = useQuery({
    queryKey: ['events', 'detail', eventId],
    queryFn: () => fetchEventById(eventId ?? ''),
    enabled: isValidEventId,
    retry: false,
  })
  const eventDateValue = event?.date

  useEffect(() => {
    if (!eventDateValue) {
      return
    }

    const updateCurrentTime = () => setCurrentTime(Date.now())
    updateCurrentTime()
    const intervalId = window.setInterval(updateCurrentTime, 60_000)

    return () => window.clearInterval(intervalId)
  }, [eventDateValue])

  const maxTickets = Math.max(1, event?.availableSeats ?? 1)
  const quantity =
    ticketSelection.eventId === eventId &&
    ticketSelection.availableSeats === event?.availableSeats
      ? ticketSelection.quantity
      : 1
  const quantityError =
    quantityErrorState && quantityErrorState.eventId === eventId
      ? quantityErrorState.message
      : null

  const bookingMutation = useMutation({
    mutationFn: ({
      id,
      tickets,
    }: {
      id: string
      tickets: number
    }) => bookEventTickets(id, { tickets }),
    retry: false,
    onSuccess: (result, variables) => {
      queryClient.setQueryData<PublicEvent>(
        ['events', 'detail', variables.id],
        (current) =>
          current
            ? { ...current, availableSeats: result.availableSeats }
            : current,
      )
      void queryClient.invalidateQueries({
        queryKey: ['events', 'upcoming'],
      })
      void queryClient.invalidateQueries({ queryKey: ['bookings'] })
    },
    onError: (error, variables) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        logout()
        navigate('/login', {
          replace: true,
          state: {
            from: {
              pathname: location.pathname,
              search: location.search,
              hash: location.hash,
            },
          },
        })
        return
      }

      if (axios.isAxiosError(error) && error.response?.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: ['events', 'detail', variables.id],
        })
      }
    },
    onSettled: () => {
      submissionLock.current = false
    },
  })

  if (!isValidEventId) {
    return (
      <div className="ticket-booking-page">
        <BookingBackLink />
        <BookingState
          message="The event link is not valid. Choose an event from the listing before booking."
          title="Invalid event link"
        />
      </div>
    )
  }

  if (isEventPending) {
    return (
      <div className="ticket-booking-page">
        <BookingBackLink eventId={eventId} />
        <div aria-live="polite" className="ticket-booking-state" role="status">
          <span aria-hidden="true" className="ticket-booking-state__spinner" />
          <p>Loading event and checking availability…</p>
        </div>
      </div>
    )
  }

  if (isEventError) {
    const isNotFound =
      axios.isAxiosError(eventError) && eventError.response?.status === 404

    return (
      <div className="ticket-booking-page">
        <BookingBackLink eventId={eventId} />
        <BookingState
          eventId={eventId}
          message={
            isNotFound
              ? 'This event may have been removed or is no longer available.'
              : getApiErrorMessage(
                  eventError,
                  'We could not load the event. Please try again.',
                )
          }
          retry={isNotFound ? undefined : () => void refetchEvent()}
          title={isNotFound ? 'Event not found' : 'Booking unavailable'}
        />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="ticket-booking-page">
        <BookingBackLink eventId={eventId} />
        <BookingState
          eventId={eventId}
          message="The server returned no event details. Please try again."
          title="Booking unavailable"
        />
      </div>
    )
  }

  if (bookingMutation.data?.booking.status === 'confirmed') {
    return (
      <div className="ticket-booking-page">
        <BookingSuccess event={event} result={bookingMutation.data} />
      </div>
    )
  }

  const eventDate = new Date(event.date)
  const bookingUnavailableReason = getEventBookingUnavailableReason(
    event,
    currentTime ?? dataUpdatedAt,
  )
  const selectedQuantity = Math.max(1, Math.min(quantity, maxTickets))
  const canSubmit =
    !bookingUnavailableReason &&
    !isEventFetching &&
    !bookingMutation.isPending

  const handleSubmit = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()

    if (
      submissionLock.current ||
      bookingMutation.isPending ||
      isEventFetching ||
      !eventId
    ) {
      return
    }

    const checkedAt = Date.now()
    setCurrentTime(checkedAt)
    const currentUnavailableReason = getEventBookingUnavailableReason(
      event,
      checkedAt,
    )
    if (currentUnavailableReason) {
      return
    }

    if (
      !Number.isInteger(selectedQuantity) ||
      selectedQuantity < 1 ||
      selectedQuantity > event.availableSeats
    ) {
      setQuantityErrorState({
        eventId,
        message: `Choose between 1 and ${event.availableSeats} available tickets.`,
      })
      return
    }

    setQuantityErrorState(null)
    submissionLock.current = true
    bookingMutation.mutate({
      id: eventId,
      tickets: selectedQuantity,
    })
  }

  if (bookingMutation.data) {
    return (
      <div className="ticket-booking-page">
        <BookingBackLink eventId={eventId} />
        <BookingState
          eventId={eventId}
          message="The server did not return a confirmed booking. No success is shown until the booking is confirmed."
          title="Booking not confirmed"
        />
      </div>
    )
  }

  return (
    <section aria-labelledby="ticket-booking-title" className="ticket-booking-page">
      <BookingBackLink eventId={eventId} />
      <header className="ticket-booking__intro">
        <p className="ticket-booking__eyebrow">ONE MORE STEP</p>
        <h1 id="ticket-booking-title">Complete Your Booking</h1>
        <p>
          Choose how many tickets you need, then confirm your booking.
        </p>
      </header>

      <form
        aria-label="Confirm event booking"
        className="ticket-booking-layout"
        onSubmit={handleSubmit}
      >
        <section
          aria-labelledby="booking-event-title"
          className="booking-event"
        >
          <div className="booking-event__heading">
            <div>
              <p className="booking-event__eyebrow">SELECTED EVENT</p>
              <h2 id="booking-event-title">{event.title}</h2>
            </div>
            <Badge tone={event.status === 'upcoming' ? 'success' : 'danger'}>
              {event.status === 'upcoming' ? 'Upcoming' : 'Cancelled'}
            </Badge>
          </div>
          <p className="booking-event__description">{event.description}</p>
          <dl className="booking-event__facts">
            <div>
              <dt>Date &amp; time</dt>
              <dd>
                <time dateTime={event.date}>
                  {eventDateFormatter.format(eventDate)}
                </time>
                <time dateTime={event.date}>
                  {eventTimeFormatter.format(eventDate)}
                </time>
              </dd>
            </div>
            <div>
              <dt>Venue</dt>
              <dd>{event.location}</dd>
            </div>
            <div>
              <dt>Available seats</dt>
              <dd>{event.availableSeats}</dd>
            </div>
          </dl>

          <div className="booking-event__quantity">
            <div>
              <h3>Number of tickets</h3>
              <p>
                {event.availableSeats > 0
                  ? `Select 1 to ${event.availableSeats} ticket${event.availableSeats === 1 ? '' : 's'}.`
                  : 'No tickets are currently available.'}
              </p>
            </div>
            <TicketQuantitySelector
              disabled={!canSubmit}
              max={maxTickets}
              onChange={(nextQuantity) => {
                setTicketSelection({
                  eventId,
                  availableSeats: event.availableSeats,
                  quantity: nextQuantity,
                })
                setQuantityErrorState(null)
              }}
              value={selectedQuantity}
            />
          </div>
          {isEventFetching && (
            <p aria-live="polite" className="booking-event__checking" role="status">
              Checking the latest seat availability…
            </p>
          )}
          {bookingUnavailableReason && (
            <p className="booking-event__unavailable" role="status">
              {bookingUnavailableReason}
            </p>
          )}
        </section>

        <aside
          aria-labelledby="booking-summary-title"
          className="booking-summary"
        >
          <p className="booking-summary__eyebrow">REVIEW YOUR ORDER</p>
          <h2 id="booking-summary-title">Booking Summary</h2>
          <dl className="booking-summary__details">
            <div>
              <dt>Event</dt>
              <dd>{event.title}</dd>
            </div>
            <div>
              <dt>Ticket quantity</dt>
              <dd>
                {selectedQuantity}{' '}
                {selectedQuantity === 1 ? 'ticket' : 'tickets'}
              </dd>
            </div>
            <div>
              <dt>Seats currently available</dt>
              <dd>{event.availableSeats}</dd>
            </div>
            <div>
              <dt>Price per ticket</dt>
              <dd>{event.ticketPrice === 0 ? 'Free' : event.ticketPrice}</dd>
            </div>
            <div>
              <dt>Reservation total</dt>
              <dd>
                {event.ticketPrice === 0
                  ? 'Free'
                  : event.ticketPrice * selectedQuantity}
              </dd>
            </div>
          </dl>
          {quantityError && (
            <p className="booking-summary__error" role="alert">
              {quantityError}
            </p>
          )}
          {bookingMutation.isError && (
            <p className="booking-summary__error" role="alert">
              {getApiErrorMessage(
                bookingMutation.error,
                'Your booking could not be completed. Please try again.',
              )}
            </p>
          )}
          <button
            className="ticket-booking__submit"
            disabled={!canSubmit}
            type="submit"
          >
            {bookingMutation.isPending ? (
              <>
                <span
                  aria-hidden="true"
                  className="ticket-booking__spinner"
                />
                Confirming…
              </>
            ) : (
              <>
                Confirm Booking
                <span aria-hidden="true">→</span>
              </>
            )}
          </button>
          <p className="booking-summary__note">
            No payment is processed. The event service confirms a reservation;
            currency and payment are not configured.
          </p>
        </aside>
      </form>
    </section>
  )
}
