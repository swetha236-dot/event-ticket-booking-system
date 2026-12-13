import axios from 'axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { useAuth } from '../../auth/context/useAuth'
import type { PublicEvent } from '../../events/types/event'
import { cancelBooking, fetchMyBookings } from '../services/bookingApi'
import type { MyBooking, MyBookingsPage as MyBookingsData } from '../types/booking'
import './MyBookingsPage.css'

const bookingDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const eventDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const eventTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401
}

function BookingCard({
  booking,
  currentTime,
  cancelPending,
  onCancel,
}: {
  booking: MyBooking
  currentTime: number
  cancelPending: boolean
  onCancel: (booking: MyBooking, trigger: HTMLButtonElement) => void
}) {
  const event = booking.event
  const canCancel =
    booking.status === 'confirmed' &&
    event !== null &&
    Date.parse(event.date) > currentTime

  return (
    <article
      aria-labelledby={`booking-${booking.id}-title`}
      className={`my-booking-card${booking.status === 'cancelled' ? ' my-booking-card--cancelled' : ''}`}
    >
      <div className="my-booking-card__main">
        <div className="my-booking-card__heading">
          <div className="my-booking-card__title-wrap">
            <p className="my-booking-card__eyebrow">EVENT BOOKING</p>
            <h2 id={`booking-${booking.id}-title`}>
              {event?.title ?? 'Event details unavailable'}
            </h2>
          </div>
          <Badge
            className="my-booking-card__status"
            tone={booking.status === 'confirmed' ? 'success' : 'neutral'}
          >
            {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
          </Badge>
        </div>

        {event ? (
          <dl className="my-booking-card__event-facts">
            <div>
              <dt>Event date</dt>
              <dd>
                <time dateTime={event.date}>
                  {eventDateFormatter.format(new Date(event.date))}
                </time>
                <time dateTime={event.date}>
                  {eventTimeFormatter.format(new Date(event.date))}
                </time>
              </dd>
            </div>
            <div>
              <dt>Venue</dt>
              <dd>{event.location}</dd>
            </div>
          </dl>
        ) : (
          <p className="my-booking-card__missing-event">
            The event may have been removed. Your booking record is still
            available below.
          </p>
        )}

        <dl className="my-booking-card__booking-facts">
          <div>
            <dt>Booking ID</dt>
            <dd className="my-booking-card__id">{booking.id}</dd>
          </div>
          <div>
            <dt>Tickets</dt>
            <dd>
              {booking.tickets}{' '}
              {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </dd>
          </div>
          <div>
            <dt>Reservation total</dt>
            <dd>{booking.totalPrice === 0 ? 'Free' : booking.totalPrice}</dd>
          </div>
          <div>
            <dt>Booked on</dt>
            <dd>
              <time dateTime={booking.createdAt}>
                {bookingDateFormatter.format(new Date(booking.createdAt))}
              </time>
            </dd>
          </div>
        </dl>
      </div>

      <div className="my-booking-card__actions">
        <Link
          className="my-booking-card__details-link my-booking-card__ticket-link"
          to={`/my-bookings/${booking.id}`}
        >
          View ticket details
          <span aria-hidden="true">→</span>
        </Link>
        {event && (
          <Link
            className="my-booking-card__details-link"
            to={`/events/${event.id}`}
          >
            View event
            <span aria-hidden="true">→</span>
          </Link>
        )}
        {canCancel && (
          <button
            className="my-booking-card__cancel"
            disabled={cancelPending}
            onClick={(event) => onCancel(booking, event.currentTarget)}
            type="button"
          >
            Cancel booking
          </button>
        )}
        {booking.status === 'confirmed' && event && !canCancel && (
          <p className="my-booking-card__restriction">
            Cancellation is unavailable after the event starts.
          </p>
        )}
      </div>
    </article>
  )
}

function CancellationDialog({
  booking,
  isPending,
  error,
  onConfirm,
  onDismiss,
}: {
  booking: MyBooking
  isPending: boolean
  error: unknown
  onConfirm: () => void
  onDismiss: () => void
}) {
  const dialogRef = useRef<HTMLElement>(null)
  const keepBookingRef = useRef<HTMLButtonElement>(null)
  const confirmBookingRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isPending) {
      dialogRef.current?.focus()
    } else {
      keepBookingRef.current?.focus()
    }
  }, [isPending])

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isPending && event.key === 'Tab') {
      event.preventDefault()
      return
    }

    if (event.key === 'Escape' && !isPending) {
      event.preventDefault()
      onDismiss()
      return
    }

    if (
      event.key === 'Tab' &&
      event.shiftKey &&
      document.activeElement === keepBookingRef.current
    ) {
      event.preventDefault()
      confirmBookingRef.current?.focus()
    } else if (
      event.key === 'Tab' &&
      !event.shiftKey &&
      document.activeElement === confirmBookingRef.current
    ) {
      event.preventDefault()
      keepBookingRef.current?.focus()
    }
  }

  return (
    <div className="my-bookings-dialog-backdrop">
      <section
        aria-labelledby="cancel-booking-title"
        aria-describedby="cancel-booking-description"
        aria-modal="true"
        className="my-bookings-dialog"
        onKeyDown={handleKeyDown}
        ref={dialogRef}
        role="alertdialog"
        tabIndex={-1}
      >
        <p className="my-bookings-dialog__eyebrow">PLEASE CONFIRM</p>
        <h2 id="cancel-booking-title">Cancel this booking?</h2>
        <p id="cancel-booking-description">
          {booking.event?.title
            ? `Your ${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'} for ${booking.event.title} will be cancelled.`
            : 'This booking will be cancelled.'}
        </p>
        {error !== null && error !== undefined && (
          <p className="my-bookings-dialog__error" role="alert">
            {getApiErrorMessage(
              error,
              'The booking could not be cancelled. Please try again.',
            )}
          </p>
        )}
        <div className="my-bookings-dialog__actions">
          <button
            className="my-bookings-dialog__keep"
            disabled={isPending}
            onClick={onDismiss}
            ref={keepBookingRef}
            type="button"
          >
            Keep booking
          </button>
          <button
            className="my-bookings-dialog__confirm"
            disabled={isPending}
            onClick={onConfirm}
            ref={confirmBookingRef}
            type="button"
          >
            {isPending ? 'Cancelling…' : 'Yes, cancel booking'}
          </button>
        </div>
      </section>
    </div>
  )
}

export function MyBookingsPage() {
  const [page, setPage] = useState(1)
  const [bookingFilter, setBookingFilter] = useState<
    'all' | 'upcoming' | 'past' | 'cancelled'
  >('all')
  const [selectedBooking, setSelectedBooking] = useState<MyBooking | null>(null)
  const [currentTime, setCurrentTime] = useState(() => Date.now())
  const [cancellationNotice, setCancellationNotice] = useState('')
  const cancellationNoticeRef = useRef<HTMLParagraphElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logout } = useAuth()
  const cancellationLock = useRef(false)
  const cancelTriggerRef = useRef<HTMLButtonElement | null>(null)
  const queryKey = ['bookings', 'mine', page] as const
  const {
    data,
    error,
    isError,
    isFetching,
    isPending,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: () => fetchMyBookings(page),
    retry: false,
  })

  const cancellationMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const result = await cancelBooking(bookingId)

      if (result.booking.id !== bookingId) {
        throw new Error('The cancellation service returned a different booking.')
      }

      return result
    },
    retry: false,
    onSuccess: (result) => {
      if (result.booking.status !== 'cancelled') {
        return
      }

      queryClient.setQueriesData<MyBookingsData>(
        { queryKey: ['bookings', 'mine'] },
        (current) =>
          current
            ? {
                ...current,
                bookings: current.bookings.map((booking) =>
                  booking.id === result.booking.id
                    ? {
                        ...booking,
                        status: 'cancelled',
                        updatedAt: result.booking.updatedAt,
                      }
                    : booking,
                ),
              }
            : current,
      )
      queryClient.setQueryData<PublicEvent>(
        ['events', 'detail', result.booking.event],
        (event) =>
          event
            ? { ...event, availableSeats: result.availableSeats }
            : event,
      )
      void queryClient.invalidateQueries({ queryKey: ['bookings'] })
      void queryClient.invalidateQueries({ queryKey: ['events', 'upcoming'] })
      setCancellationNotice('Your booking was cancelled successfully.')
      setSelectedBooking(null)
    },
    onError: (mutationError) => {
      if (isUnauthorized(mutationError)) {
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

      if (
        axios.isAxiosError(mutationError) &&
        mutationError.response?.status === 409
      ) {
        void queryClient.invalidateQueries({ queryKey: ['bookings'] })
      }
    },
    onSettled: () => {
      cancellationLock.current = false
    },
  })

  const visibleBookings = (data?.bookings ?? []).filter((booking) => {
    if (bookingFilter === 'all') {
      return true
    }
    if (bookingFilter === 'cancelled') {
      return booking.status === 'cancelled'
    }
    if (!booking.event) {
      return false
    }

    const isUpcoming = Date.parse(booking.event.date) > currentTime
    return bookingFilter === 'upcoming'
      ? booking.status === 'confirmed' &&
          isUpcoming &&
          booking.event.status === 'upcoming'
      : !isUpcoming
  })

  useEffect(() => {
    const intervalId = window.setInterval(() => setCurrentTime(Date.now()), 60_000)
    return () => window.clearInterval(intervalId)
  }, [])

  useEffect(() => {
    if (!selectedBooking && cancellationMutation.isIdle) {
      cancelTriggerRef.current?.focus()
    }
  }, [selectedBooking, cancellationMutation.isIdle])

  useEffect(() => {
    if (cancellationNotice) {
      cancellationNoticeRef.current?.focus()
    }
  }, [cancellationNotice])

  useEffect(() => {
    if (isError && isUnauthorized(error)) {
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
    }
  }, [error, isError, location, logout, navigate])

  const beginCancellation = (
    booking: MyBooking,
    trigger: HTMLButtonElement,
  ) => {
    cancellationMutation.reset()
    setCancellationNotice('')
    cancelTriggerRef.current = trigger
    setSelectedBooking(booking)
  }

  const dismissCancellation = () => {
    if (!cancellationMutation.isPending) {
      setSelectedBooking(null)
    }
  }

  const confirmCancellation = () => {
    if (
      !selectedBooking ||
      cancellationLock.current ||
      cancellationMutation.isPending
    ) {
      return
    }

    cancellationLock.current = true
    cancellationMutation.mutate(selectedBooking.id)
  }

  return (
    <section aria-labelledby="my-bookings-title" className="my-bookings-page">
      <header className="my-bookings-page__intro">
        <p className="my-bookings-page__eyebrow">YOUR PLANS</p>
        <h1 id="my-bookings-title">My Tickets</h1>
        <p>
          Review your bookings, event details, and eligible cancellation options.
        </p>
      </header>

      <div aria-label="Filter bookings" className="my-bookings-filters" role="group">
        {([
          ['all', 'All tickets'],
          ['upcoming', 'Upcoming'],
          ['past', 'Past events'],
          ['cancelled', 'Cancelled'],
        ] as const).map(([value, label]) => (
          <button
            aria-pressed={bookingFilter === value}
            key={value}
            onClick={() => setBookingFilter(value)}
            type="button"
          >
            {label}
          </button>
        ))}
        <span>Filters apply to this page of your booking history.</span>
      </div>

      {cancellationNotice && (
        <p
          aria-live="polite"
          className="my-bookings-notice"
          ref={cancellationNoticeRef}
          role="status"
          tabIndex={-1}
        >
          <span aria-hidden="true">✓</span>
          {cancellationNotice}
        </p>
      )}

      {isPending && (
        <div aria-live="polite" className="my-bookings-state" role="status">
          <span aria-hidden="true" className="my-bookings-state__spinner" />
          <p>Loading your bookings…</p>
        </div>
      )}

      {isError && !isUnauthorized(error) && (
        <div className="my-bookings-state my-bookings-state--error" role="alert">
          <span aria-hidden="true" className="my-bookings-state__symbol">
            !
          </span>
          <h2>Your bookings couldn’t be loaded</h2>
          <p>
            {getApiErrorMessage(
              error,
              'Something went wrong while loading your bookings. Please try again.',
            )}
          </p>
          <button
            className="my-bookings-state__retry"
            onClick={() => void refetch()}
            type="button"
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !isError && data?.bookings.length === 0 && (
        <div className="my-bookings-state my-bookings-state--empty">
          <span aria-hidden="true" className="my-bookings-state__symbol">
            ◷
          </span>
          <h2>
            {data.pagination.total === 0
              ? 'Your bookings will appear here'
              : 'No bookings on this page'}
          </h2>
          <p>
            {data.pagination.total === 0
              ? 'Once you book an event, you can review your tickets and booking status here.'
              : 'Try another bookings page to find the booking you are looking for.'}
          </p>
          {data.pagination.total === 0 && (
            <Link className="my-bookings-state__browse" to="/events">
              Discover events
            </Link>
          )}
          {data.pagination.totalPages > 1 && (
            <PageControls
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              isFetching={isFetching}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {!isPending && !isError && data && data.bookings.length > 0 && (
        <div className="my-bookings-results">
          <div className="my-bookings-results__heading">
            <div>
              <h2>Booking history</h2>
              <p>
                {data.pagination.total}{' '}
                {data.pagination.total === 1 ? 'booking' : 'bookings'}
              </p>
            </div>
            {data.pagination.totalPages > 1 && (
              <PageControls
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                isFetching={isFetching}
                onPageChange={setPage}
              />
            )}
          </div>

          {cancellationMutation.isSuccess &&
            cancellationMutation.data.booking.status !== 'cancelled' && (
              <p className="my-bookings-error" role="alert">
                The server did not confirm the cancellation. Your booking
                status has not been changed.
              </p>
            )}

          <div aria-live="polite" className="my-bookings-list">
            {visibleBookings.map((booking) => (
              <BookingCard
                booking={booking}
                cancelPending={cancellationMutation.isPending}
                currentTime={currentTime}
                key={booking.id}
                onCancel={beginCancellation}
              />
            ))}
          </div>
          {visibleBookings.length === 0 && (
            <div className="my-bookings-state my-bookings-state--empty">
              <h2>No {bookingFilter} tickets on this page</h2>
              <p>Try a different filter or visit another page of your history.</p>
            </div>
          )}

          {data.pagination.totalPages > 1 && (
            <PageControls
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              isFetching={isFetching}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {selectedBooking && (
        <CancellationDialog
          booking={selectedBooking}
          error={cancellationMutation.error}
          isPending={cancellationMutation.isPending}
          onConfirm={confirmCancellation}
          onDismiss={dismissCancellation}
        />
      )}
    </section>
  )
}

function PageControls({
  page,
  totalPages,
  isFetching,
  onPageChange,
}: {
  page: number
  totalPages: number
  isFetching: boolean
  onPageChange: (page: number) => void
}) {
  return (
    <nav aria-label="Booking pages" className="my-bookings-pagination">
      <button
        aria-label="Previous bookings page"
        disabled={page <= 1 || isFetching}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        type="button"
      >
        Previous
      </button>
      <span aria-live="polite">
        Page {page} of {totalPages}
      </span>
      <button
        aria-label="Next bookings page"
        disabled={page >= totalPages || isFetching}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        type="button"
      >
        Next
      </button>
    </nav>
  )
}
