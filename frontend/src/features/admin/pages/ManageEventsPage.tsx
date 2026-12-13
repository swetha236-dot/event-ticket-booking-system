import axios from 'axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { useAuth } from '../../auth/context/useAuth'
import type {
  CreateEventInput,
  PublicEvent,
  UpcomingEventsPage,
} from '../../events/types/event'
import {
  cancelEvent,
  fetchEventById,
  fetchUpcomingEvents,
  setEventPublished,
  updateEvent,
} from '../../events/services/eventApi'
import {
  prepareCreateEventInput,
  type CreateEventFormErrors,
  type CreateEventFormValues,
} from '../utils/createEventValidation'
import './ManageEventsPage.css'

const eventDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const eventTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

function toLocalDateTimeValues(event: PublicEvent): CreateEventFormValues {
  const date = new Date(event.date)
  const pad = (value: number) => String(value).padStart(2, '0')

  return {
    title: event.title,
    description: event.description,
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
    location: event.location,
    ticketPrice: String(event.ticketPrice),
    totalSeats: String(event.totalSeats),
  }
}

function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401
}

function EventEditor({
  eventId,
  onClose,
  onUpdated,
}: {
  eventId: string
  onClose: () => void
  onUpdated: (event: PublicEvent) => void
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logout } = useAuth()
  const submissionLock = useRef(false)
  const [values, setValues] = useState<CreateEventFormValues | null>(null)
  const [fieldErrors, setFieldErrors] = useState<CreateEventFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  const eventQuery = useQuery({
    queryKey: ['events', 'detail', eventId],
    queryFn: () => fetchEventById(eventId),
    retry: false,
  })

  useEffect(() => {
    if (isUnauthorized(eventQuery.error)) {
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
  }, [eventQuery.error, location, logout, navigate])

  const updateMutation = useMutation({
    mutationFn: (input: CreateEventInput) => updateEvent(eventId, input),
    retry: false,
    onSuccess: (event) => {
      queryClient.setQueryData(['events', 'detail', event.id], event)
      void queryClient.invalidateQueries({ queryKey: ['events', 'upcoming'] })
      void queryClient.invalidateQueries({ queryKey: ['events', 'detail'] })
      void queryClient.invalidateQueries({ queryKey: ['bookings'] })
      onUpdated(event)
    },
    onError: (error) => {
      if (isUnauthorized(error)) {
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

      setFormError(
        getApiErrorMessage(
          error,
          'The event could not be updated. Please review the details and try again.',
        ),
      )
    },
    onSettled: () => {
      submissionLock.current = false
    },
  })

  const bookedSeats = eventQuery.data
    ? eventQuery.data.totalSeats - eventQuery.data.availableSeats
    : 0
  const minimumCapacity = Math.max(1, bookedSeats)
  const formValues =
    values ??
    (eventQuery.data ? toLocalDateTimeValues(eventQuery.data) : null)

  const updateValue = (
    field: keyof CreateEventFormValues,
    value: string,
  ) => {
    setValues((current) => {
      const currentValues =
        current ??
        (eventQuery.data ? toLocalDateTimeValues(eventQuery.data) : null)
      return currentValues ? { ...currentValues, [field]: value } : current
    })
    setFieldErrors((current) => {
      const next = { ...current, [field]: undefined }
      if (field === 'date' || field === 'time') {
        next.date = undefined
        next.time = undefined
      }
      return next
    })
    setFormError(null)
    updateMutation.reset()
  }

  const handleSubmit = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    if (
      submissionLock.current ||
      updateMutation.isPending ||
      eventQuery.isFetching ||
      !eventQuery.data ||
      !formValues
    ) {
      return
    }

    const result = prepareCreateEventInput(formValues)
    if (result.input && result.input.totalSeats < bookedSeats) {
      setFieldErrors({
        ...result.errors,
        totalSeats: `Capacity cannot be less than the ${bookedSeats} seats already booked.`,
      })
      setFormError(null)
      return
    }

    setFieldErrors(result.errors)
    setFormError(null)
    if (!result.input) {
      return
    }

    submissionLock.current = true
    updateMutation.mutate(result.input)
  }

  const describedBy = (field: keyof CreateEventFormValues) =>
    fieldErrors[field] ? `${field}-hint ${field}-error` : `${field}-hint`

  return (
    <section
      aria-labelledby="manage-event-editor-title"
      className="manage-event-editor"
    >
      <div className="manage-event-editor__heading">
        <div>
          <p className="manage-events__eyebrow">EDIT EVENT</p>
          <h2 id="manage-event-editor-title">
            {eventQuery.data?.title ?? 'Event details'}
          </h2>
        </div>
        <Button onClick={onClose} variant="quiet">
          Close
        </Button>
      </div>

      {eventQuery.isPending && (
        <p aria-live="polite" className="manage-events-state" role="status">
          Loading the latest event details…
        </p>
      )}

      {eventQuery.isError && (
        <div className="manage-events-state manage-events-state--error" role="alert">
          <h3>
            {axios.isAxiosError(eventQuery.error) &&
            eventQuery.error.response?.status === 404
              ? 'Event not found'
              : 'Event details could not be loaded'}
          </h3>
          <p>
            {getApiErrorMessage(
              eventQuery.error,
              'The event details could not be loaded. Please try again.',
            )}
          </p>
          {!(
            axios.isAxiosError(eventQuery.error) &&
            eventQuery.error.response?.status === 404
          ) && (
            <Button
              onClick={() => void eventQuery.refetch()}
              variant="secondary"
            >
              Try again
            </Button>
          )}
        </div>
      )}

      {!eventQuery.isPending &&
        !eventQuery.isError &&
        eventQuery.data &&
        formValues && (
          <form
            aria-label={`Edit ${eventQuery.data.title}`}
            className="manage-event-editor__form"
            noValidate
            onSubmit={handleSubmit}
          >
            {formError && (
              <p className="manage-events-form-error" role="alert">
                {formError}
              </p>
            )}

            <fieldset disabled={updateMutation.isPending}>
              <div className="manage-event-editor__grid">
                <div className="manage-event-editor__field manage-event-editor__field--wide">
                  <label htmlFor="edit-event-title">Event title</label>
                  <input
                    aria-describedby={describedBy('title')}
                    aria-invalid={Boolean(fieldErrors.title)}
                    id="edit-event-title"
                    onChange={(event) => updateValue('title', event.target.value)}
                    required
                    value={formValues.title}
                  />
                  <span id="title-hint">Enter a non-empty event title.</span>
                  {fieldErrors.title && (
                    <span className="manage-event-editor__field-error" id="title-error">
                      {fieldErrors.title}
                    </span>
                  )}
                </div>

                <div className="manage-event-editor__field manage-event-editor__field--wide">
                  <label htmlFor="edit-event-description">Description</label>
                  <textarea
                    aria-describedby={describedBy('description')}
                    aria-invalid={Boolean(fieldErrors.description)}
                    id="edit-event-description"
                    onChange={(event) =>
                      updateValue('description', event.target.value)
                    }
                    required
                    rows={4}
                    value={formValues.description}
                  />
                  <span id="description-hint">
                    Enter a non-empty event description.
                  </span>
                  {fieldErrors.description && (
                    <span
                      className="manage-event-editor__field-error"
                      id="description-error"
                    >
                      {fieldErrors.description}
                    </span>
                  )}
                </div>

                <div className="manage-event-editor__field">
                  <label htmlFor="edit-event-date">Event date</label>
                  <input
                    aria-describedby={describedBy('date')}
                    aria-invalid={Boolean(fieldErrors.date)}
                    id="edit-event-date"
                    onChange={(event) => updateValue('date', event.target.value)}
                    required
                    type="date"
                    value={formValues.date}
                  />
                  <span id="date-hint">The date must be in the future.</span>
                  {fieldErrors.date && (
                    <span className="manage-event-editor__field-error" id="date-error">
                      {fieldErrors.date}
                    </span>
                  )}
                </div>

                <div className="manage-event-editor__field">
                  <label htmlFor="edit-event-time">Event time</label>
                  <input
                    aria-describedby={describedBy('time')}
                    aria-invalid={Boolean(fieldErrors.time)}
                    id="edit-event-time"
                    onChange={(event) => updateValue('time', event.target.value)}
                    required
                    type="time"
                    value={formValues.time}
                  />
                  <span id="time-hint">Interpreted in your local time zone.</span>
                  {fieldErrors.time && (
                    <span className="manage-event-editor__field-error" id="time-error">
                      {fieldErrors.time}
                    </span>
                  )}
                </div>

                <p className="manage-event-editor__timezone">
                  Date and time are submitted as an ISO 8601 UTC timestamp.
                </p>

                <div className="manage-event-editor__field manage-event-editor__field--wide">
                  <label htmlFor="edit-event-location">Venue / location</label>
                  <input
                    aria-describedby={describedBy('location')}
                    aria-invalid={Boolean(fieldErrors.location)}
                    id="edit-event-location"
                    onChange={(event) =>
                      updateValue('location', event.target.value)
                    }
                    required
                    value={formValues.location}
                  />
                  <span id="location-hint">Enter a non-empty location.</span>
                  {fieldErrors.location && (
                    <span
                      className="manage-event-editor__field-error"
                      id="location-error"
                    >
                      {fieldErrors.location}
                    </span>
                  )}
                </div>

                <div className="manage-event-editor__field">
                  <label htmlFor="edit-event-price">Ticket price</label>
                  <input
                    aria-describedby={describedBy('ticketPrice')}
                    aria-invalid={Boolean(fieldErrors.ticketPrice)}
                    id="edit-event-price"
                    min="0"
                    onChange={(event) =>
                      updateValue('ticketPrice', event.target.value)
                    }
                    required
                    step="any"
                    type="number"
                    value={formValues.ticketPrice}
                  />
                  <span id="ticketPrice-hint">Must be zero or more.</span>
                  {fieldErrors.ticketPrice && (
                    <span
                      className="manage-event-editor__field-error"
                      id="ticketPrice-error"
                    >
                      {fieldErrors.ticketPrice}
                    </span>
                  )}
                </div>

                <div className="manage-event-editor__field">
                  <label htmlFor="edit-event-seats">Total seats</label>
                  <input
                    aria-describedby={describedBy('totalSeats')}
                    aria-invalid={Boolean(fieldErrors.totalSeats)}
                    id="edit-event-seats"
                    min={minimumCapacity}
                    onChange={(event) =>
                      updateValue('totalSeats', event.target.value)
                    }
                    required
                    step="1"
                    type="number"
                    value={formValues.totalSeats}
                  />
                  <span id="totalSeats-hint">
                    {bookedSeats > 0
                      ? `${bookedSeats} seats are already booked; capacity cannot be reduced below this.`
                      : 'Must be a positive whole number.'}
                  </span>
                  {fieldErrors.totalSeats && (
                    <span
                      className="manage-event-editor__field-error"
                      id="totalSeats-error"
                    >
                      {fieldErrors.totalSeats}
                    </span>
                  )}
                </div>
              </div>

              <div className="manage-event-editor__actions">
                <Button onClick={onClose} variant="quiet">
                  Cancel
                </Button>
                <Button disabled={updateMutation.isPending} type="submit">
                  {updateMutation.isPending ? 'Saving…' : 'Save changes'}
                </Button>
              </div>
            </fieldset>
          </form>
        )}
    </section>
  )
}

export function ManageEventsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logout } = useAuth()
  const cancellationLock = useRef(false)
  const [page, setPage] = useState(1)
  const [editingEventId, setEditingEventId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const eventsQuery = useQuery({
    queryKey: ['events', 'upcoming', page],
    queryFn: () => fetchUpcomingEvents(page),
    retry: false,
  })

  useEffect(() => {
    if (isUnauthorized(eventsQuery.error)) {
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
  }, [eventsQuery.error, location, logout, navigate])

  const cancelMutation = useMutation({
    mutationFn: cancelEvent,
    retry: false,
    onSuccess: (event) => {
      const currentPageData = queryClient.getQueryData<UpcomingEventsPage>([
        'events',
        'upcoming',
        page,
      ])
      if (page > 1 && currentPageData?.events.length === 1) {
        setPage((current) => Math.max(1, current - 1))
      }

      setActionError(null)
      setNotice(`"${event.title}" has been cancelled.`)
      void queryClient.invalidateQueries({ queryKey: ['events', 'upcoming'] })
      void queryClient.invalidateQueries({
        queryKey: ['events', 'detail', event.id],
      })
      void queryClient.invalidateQueries({ queryKey: ['bookings'] })
    },
    onError: (error) => {
      if (isUnauthorized(error)) {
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

      setActionError(
        getApiErrorMessage(
          error,
          'The event could not be cancelled. Please try again.',
        ),
      )
    },
    onSettled: () => {
      cancellationLock.current = false
    },
  })

  const publishMutation = useMutation({
    mutationFn: ({
      eventId,
      published,
    }: {
      eventId: string
      published: boolean
    }) => setEventPublished(eventId, published),
    retry: false,
    onSuccess: (event) => {
      setActionError(null)
      setNotice(
        `"${event.title}" is now ${event.published ? 'published' : 'unpublished'}.`,
      )
      void queryClient.invalidateQueries({ queryKey: ['events'] })
    },
    onError: (error) => {
      setActionError(
        getApiErrorMessage(
          error,
          'The event publication status could not be changed.',
        ),
      )
    },
  })

  const events = eventsQuery.data?.events ?? []
  const pagination = eventsQuery.data?.pagination

  const handleCancel = (event: PublicEvent) => {
    if (cancellationLock.current || cancelMutation.isPending) {
      return
    }

    const confirmed = window.confirm(
      `Cancel "${event.title}"? It will be marked cancelled and removed from upcoming listings. Existing booking references are preserved.`,
    )
    if (!confirmed) {
      return
    }

    cancellationLock.current = true
    setActionError(null)
    setNotice(null)
    cancelMutation.mutate(event.id)
  }

  const handleEventUpdated = (event: PublicEvent) => {
    setEditingEventId(null)
    setActionError(null)
    setNotice(`"${event.title}" has been updated.`)
  }

  return (
    <section
      aria-labelledby="manage-events-title"
      className="manage-events-page"
    >
      <header className="manage-events__intro">
        <div>
          <p className="manage-events__eyebrow">EVENT MANAGEMENT</p>
          <h1 id="manage-events-title">Manage Events</h1>
          <p>
            Review upcoming events, update their details, or cancel an event.
          </p>
        </div>
        <div className="manage-events__header-actions">
          <Button
            disabled={eventsQuery.isFetching}
            onClick={() => void eventsQuery.refetch()}
            variant="secondary"
          >
            {eventsQuery.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
          <Link className="manage-events__create" to="/admin/events/create">
            Create Event
            <span aria-hidden="true">+</span>
          </Link>
        </div>
      </header>

      <p className="manage-events__scope">
        This endpoint lists upcoming events only. Past and cancelled events are
        not included; search and filtering are not supported by this API.
      </p>

      {notice && (
        <p className="manage-events__notice" role="status">
          {notice}
        </p>
      )}
      {actionError && (
        <p className="manage-events__error" role="alert">
          {actionError}
        </p>
      )}

      {editingEventId && (
        <EventEditor
          eventId={editingEventId}
          key={editingEventId}
          onClose={() => setEditingEventId(null)}
          onUpdated={handleEventUpdated}
        />
      )}

      <section
        aria-labelledby="manage-events-list-title"
        className="manage-events-list"
      >
        <div className="manage-events-list__heading">
          <div>
            <p className="manage-events__eyebrow">LIVE FROM EVENTS API</p>
            <h2 id="manage-events-list-title">Upcoming events</h2>
          </div>
          {pagination && (
            <p className="manage-events-list__count">
              {pagination.total} {pagination.total === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>

        {eventsQuery.isPending && (
          <div aria-live="polite" className="manage-events-skeletons" role="status">
            <span className="manage-events__visually-hidden">
              Loading events…
            </span>
            {Array.from({ length: 3 }, (_, index) => (
              <div
                aria-hidden="true"
                className="manage-events-skeleton"
                key={index}
              >
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        )}

        {eventsQuery.isError && (
          <div className="manage-events-state manage-events-state--error" role="alert">
            <h3>Events couldn’t be loaded</h3>
            <p>
              {getApiErrorMessage(
                eventsQuery.error,
                'The event information could not be loaded. Please try again.',
              )}
            </p>
            <Button
              onClick={() => void eventsQuery.refetch()}
              variant="secondary"
            >
              Try again
            </Button>
          </div>
        )}

        {!eventsQuery.isPending &&
          !eventsQuery.isError &&
          pagination?.total === 0 && (
            <div className="manage-events-state">
              <h3>No upcoming events</h3>
              <p>
                There are no upcoming events in the listing. Create an event to
                add one to the schedule.
              </p>
              <Link className="manage-events__create" to="/admin/events/create">
                Create Event
                <span aria-hidden="true">+</span>
              </Link>
            </div>
          )}

        {!eventsQuery.isPending &&
          !eventsQuery.isError &&
          pagination &&
          pagination.total > 0 &&
          events.length === 0 && (
            <div className="manage-events-state">
              <h3>No events on this page</h3>
              <p>Use the page controls to return to the available events.</p>
              <Button
                onClick={() => setPage(Math.max(1, pagination.totalPages))}
                variant="secondary"
              >
                Return to available events
              </Button>
            </div>
          )}

        {!eventsQuery.isPending &&
          !eventsQuery.isError &&
          events.length > 0 && (
            <div aria-live="polite" className="manage-events-list__items">
              {events.map((event) => {
                const eventDate = new Date(event.date)
                const cancelPending =
                  cancelMutation.isPending &&
                  cancelMutation.variables === event.id

                return (
                  <article className="manage-event-card" key={event.id}>
                    <div className="manage-event-card__main">
                      <div className="manage-event-card__title">
                        <div>
                          <h3>{event.title}</h3>
                          <p>{event.location}</p>
                        </div>
                        <Badge tone={event.status === 'upcoming' ? 'success' : 'neutral'}>
                          {event.status === 'upcoming' ? 'Upcoming' : 'Cancelled'}
                        </Badge>
                        <Badge tone={event.published ? 'success' : 'neutral'}>
                          {event.published ? 'Published' : 'Unpublished'}
                        </Badge>
                      </div>

                      <dl className="manage-event-card__facts">
                        <div>
                          <dt>Date and time</dt>
                          <dd>
                            <time dateTime={event.date}>
                              {eventDateFormatter.format(eventDate)}
                            </time>
                            <span aria-hidden="true"> · </span>
                            <time dateTime={event.date}>
                              {eventTimeFormatter.format(eventDate)}
                            </time>
                          </dd>
                        </div>
                        <div>
                          <dt>Seats</dt>
                          <dd>
                            {event.availableSeats} available of {event.totalSeats}
                          </dd>
                        </div>
                        <div>
                          <dt>Ticket price</dt>
                          <dd>{event.ticketPrice}</dd>
                        </div>
                      </dl>

                      <p className="manage-event-card__id">
                        Event ID <code>{event.id}</code>
                      </p>
                    </div>

                    <div className="manage-event-card__actions">
                      <Link
                        aria-label={`View details for ${event.title}`}
                        className="manage-event-card__details"
                        to={`/events/${event.id}`}
                      >
                        View details
                      </Link>
                      <Button
                        disabled={publishMutation.isPending}
                        onClick={() =>
                          publishMutation.mutate({
                            eventId: event.id,
                            published: !event.published,
                          })
                        }
                        variant="secondary"
                      >
                        {publishMutation.isPending &&
                        publishMutation.variables?.eventId === event.id
                          ? 'Saving…'
                          : event.published
                            ? 'Unpublish'
                            : 'Publish'}
                      </Button>
                      <Button
                        disabled={cancelMutation.isPending}
                        onClick={() => {
                          setNotice(null)
                          setActionError(null)
                          setEditingEventId(event.id)
                        }}
                        variant="secondary"
                      >
                        Edit
                      </Button>
                      <Button
                        className="manage-event-card__cancel"
                        disabled={cancelMutation.isPending || editingEventId === event.id}
                        onClick={() => handleCancel(event)}
                        variant="quiet"
                      >
                        {cancelPending ? 'Cancelling…' : 'Cancel event'}
                      </Button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

        {pagination && pagination.totalPages > 1 && (
          <nav aria-label="Manage event pages" className="manage-events-pagination">
            <Button
              disabled={page <= 1 || eventsQuery.isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              variant="secondary"
            >
              Previous
            </Button>
            <span aria-live="polite">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              disabled={
                page >= pagination.totalPages || eventsQuery.isFetching
              }
              onClick={() =>
                setPage((current) =>
                  Math.min(pagination.totalPages, current + 1),
                )
              }
              variant="secondary"
            >
              Next
            </Button>
          </nav>
        )}
      </section>
    </section>
  )
}
