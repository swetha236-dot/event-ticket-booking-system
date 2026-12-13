import axios from 'axios'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import type { CreateEventFormErrors, CreateEventFormValues } from '../utils/createEventValidation'
import { prepareCreateEventInput } from '../utils/createEventValidation'
import { useAuth } from '../../auth/context/useAuth'
import { createEvent } from '../../events/services/eventApi'
import type { PublicEvent } from '../../events/types/event'
import './CreateEventPage.css'

const initialValues: CreateEventFormValues = {
  title: '',
  description: '',
  date: '',
  time: '',
  location: '',
  ticketPrice: '',
  totalSeats: '',
}

const eventDateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'long',
  timeStyle: 'short',
})

const formFields: readonly (keyof CreateEventFormValues)[] = [
  'title',
  'description',
  'date',
  'time',
  'location',
  'ticketPrice',
  'totalSeats',
  'category',
  'city',
  'state',
  'coverImage',
  'eventType',
  'dateStatus',
  'sourceUrl',
  'sourceName',
  'verifiedAt',
  'featured',
  'published',
]

function isCreateEventField(
  field: string,
): field is keyof CreateEventFormValues {
  return formFields.some((formField) => formField === field)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getApiFieldErrors(error: unknown): CreateEventFormErrors {
  if (!axios.isAxiosError(error)) {
    return {}
  }

  const responseBody: unknown = error.response?.data
  if (!isRecord(responseBody) || !Array.isArray(responseBody.errors)) {
    return {}
  }

  const fieldErrors: CreateEventFormErrors = {}
  for (const item of responseBody.errors) {
    if (!isRecord(item) || typeof item.field !== 'string' || typeof item.message !== 'string') {
      continue
    }

    if (isCreateEventField(item.field)) {
      fieldErrors[item.field] = item.message
    }
  }

  return fieldErrors
}

function CreateEventSuccess({ event }: { event: PublicEvent }) {
  return (
    <section
      aria-labelledby="create-event-success-title"
      className="create-event-success"
      role="status"
    >
      <span aria-hidden="true" className="create-event-success__mark">
        ✓
      </span>
      <p className="create-event__eyebrow">EVENT CREATED</p>
      <h2 id="create-event-success-title">Your event is ready</h2>
      <p className="create-event-success__intro">
        The event service confirmed that this event was created.
      </p>

      <dl className="create-event-success__details">
        <div>
          <dt>Event</dt>
          <dd>{event.title}</dd>
        </div>
        <div className="create-event-success__description">
          <dt>Description</dt>
          <dd>{event.description}</dd>
        </div>
        <div>
          <dt>Date and time</dt>
          <dd>
            <time dateTime={event.date}>
              {eventDateFormatter.format(new Date(event.date))}
            </time>
          </dd>
        </div>
        <div>
          <dt>Venue</dt>
          <dd>{event.location}</dd>
        </div>
        <div>
          <dt>Ticket price</dt>
          <dd>{event.ticketPrice}</dd>
        </div>
        <div>
          <dt>Total seats</dt>
          <dd>{event.totalSeats}</dd>
        </div>
        <div>
          <dt>Available seats</dt>
          <dd>{event.availableSeats}</dd>
        </div>
        <div className="create-event-success__id">
          <dt>Event ID</dt>
          <dd>{event.id}</dd>
        </div>
      </dl>

      <div className="create-event-success__actions">
        <Link className="create-event__submit" to="/admin/events">
          Manage Events
          <span aria-hidden="true">→</span>
        </Link>
        <Link className="create-event__secondary" to="/admin/dashboard">
          Return to dashboard
        </Link>
      </div>
    </section>
  )
}

export function CreateEventPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logout } = useAuth()
  const submissionLock = useRef(false)
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState<CreateEventFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [createdEvent, setCreatedEvent] = useState<PublicEvent | null>(null)

  const createMutation = useMutation({
    mutationFn: createEvent,
    retry: false,
    onSuccess: (event) => {
      void queryClient.invalidateQueries({ queryKey: ['events', 'upcoming'] })
      setCreatedEvent(event)
    },
    onError: (error) => {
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

      setFieldErrors(getApiFieldErrors(error))
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        setFormError(
          'The event could not be created because of a conflict. Review the details and try again.',
        )
        return
      }

      setFormError(
        error instanceof Error && !axios.isAxiosError(error)
          ? error.message
          : getApiErrorMessage(
              error,
              'The event could not be created. Please try again.',
            ),
      )
    },
    onSettled: () => {
      submissionLock.current = false
    },
  })

  const updateValue = (
    field: keyof CreateEventFormValues,
    value: string,
  ) => {
    setValues((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => {
      const next = { ...current, [field]: undefined }
      if (field === 'date' || field === 'time') {
        next.date = undefined
        next.time = undefined
      }
      return next
    })
    setFormError(null)
    createMutation.reset()
  }

  const handleSubmit = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    if (submissionLock.current || createMutation.isPending) {
      return
    }

    const result = prepareCreateEventInput(values)
    setFieldErrors(result.errors)
    setFormError(null)

    if (!result.input) {
      return
    }

    submissionLock.current = true
    createMutation.mutate(result.input)
  }

  const handleCreateAnother = () => {
    setValues(initialValues)
    setFieldErrors({})
    setFormError(null)
    setCreatedEvent(null)
    createMutation.reset()
  }

  if (createdEvent) {
    return (
      <div className="create-event-page">
        <Link className="create-event__back" to="/admin/dashboard">
          <span aria-hidden="true">←</span>
          Back to Dashboard
        </Link>
        <CreateEventSuccess event={createdEvent} />
        <button
          className="create-event__another"
          onClick={handleCreateAnother}
          type="button"
        >
          Create another event
        </button>
      </div>
    )
  }

  const describedBy = (field: keyof CreateEventFormValues) =>
    fieldErrors[field] ? `${field}-hint ${field}-error` : `${field}-hint`

  return (
    <section aria-labelledby="create-event-title" className="create-event-page">
      <Link className="create-event__back" to="/admin/dashboard">
        <span aria-hidden="true">←</span>
        Back to Dashboard
      </Link>

      <header className="create-event__intro">
        <p className="create-event__eyebrow">EVENT MANAGEMENT</p>
        <h1 id="create-event-title">Create Event</h1>
        <p>
          Add an event to the upcoming schedule. Your changes are saved only
          after the event service confirms creation.
        </p>
      </header>

      <form
        aria-label="Create event"
        className="create-event-form"
        noValidate
        onSubmit={handleSubmit}
      >
        {formError && (
          <div className="create-event-form__error" role="alert">
            <span aria-hidden="true">!</span>
            <p>{formError}</p>
          </div>
        )}

        <fieldset className="create-event-form__fields" disabled={createMutation.isPending}>
          <section aria-labelledby="event-details-title" className="create-event-form__section">
            <div className="create-event-form__section-heading">
              <span aria-hidden="true" className="create-event-form__step">
                01
              </span>
              <div>
                <h2 id="event-details-title">Event details</h2>
                <p>Tell guests what the event is and where it will happen.</p>
              </div>
            </div>

            <div className="create-event-form__grid">
              <div className="create-event-field create-event-field--wide">
                <label htmlFor="event-title">Event title</label>
                <input
                  aria-describedby={describedBy('title')}
                  aria-invalid={Boolean(fieldErrors.title)}
                  autoComplete="off"
                  id="event-title"
                  name="title"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateValue('title', event.target.value)
                  }
                  placeholder="e.g. Product Design Summit"
                  required
                  type="text"
                  value={values.title}
                />
                <span className="create-event-field__hint" id="title-hint">
                  Use a clear name that guests will recognize.
                </span>
                {fieldErrors.title && (
                  <span className="create-event-field__error" id="title-error">
                    {fieldErrors.title}
                  </span>
                )}
              </div>

              <div className="create-event-field create-event-field--wide">
                <label htmlFor="event-description">Description</label>
                <textarea
                  aria-describedby={describedBy('description')}
                  aria-invalid={Boolean(fieldErrors.description)}
                  id="event-description"
                  name="description"
                  onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                    updateValue('description', event.target.value)
                  }
                  placeholder="Share the details guests need to know."
                  required
                  rows={5}
                  value={values.description}
                />
                <span
                  className="create-event-field__hint"
                  id="description-hint"
                >
                  A concise description helps guests understand the experience.
                </span>
                {fieldErrors.description && (
                  <span
                    className="create-event-field__error"
                    id="description-error"
                  >
                    {fieldErrors.description}
                  </span>
                )}
              </div>

              <div className="create-event-field create-event-field--wide">
                <label htmlFor="event-location">Venue / location</label>
                <input
                  aria-describedby={describedBy('location')}
                  aria-invalid={Boolean(fieldErrors.location)}
                  autoComplete="street-address"
                  id="event-location"
                  name="location"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateValue('location', event.target.value)
                  }
                  placeholder="e.g. Bengaluru International Exhibition Centre"
                  required
                  type="text"
                  value={values.location}
                />
                <span className="create-event-field__hint" id="location-hint">
                  Enter the venue name or location guests should visit.
                </span>
                {fieldErrors.location && (
                  <span className="create-event-field__error" id="location-error">
                    {fieldErrors.location}
                  </span>
                )}
              </div>

              <div className="create-event-field">
                <label htmlFor="event-category">Category</label>
                <select
                  id="event-category"
                  name="category"
                  onChange={(event) =>
                    updateValue('category', event.target.value)
                  }
                  value={values.category ?? 'community'}
                >
                  {['music','festivals','technology','workshops','sports','art','food','business','education','comedy','travel','community'].map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="create-event-field">
                <label htmlFor="event-city">City</label>
                <input
                  id="event-city"
                  name="city"
                  onChange={(event) => updateValue('city', event.target.value)}
                  placeholder="e.g. Bengaluru"
                  type="text"
                  value={values.city ?? ''}
                />
              </div>

              <div className="create-event-field">
                <label htmlFor="event-state">State</label>
                <input
                  id="event-state"
                  name="state"
                  onChange={(event) => updateValue('state', event.target.value)}
                  placeholder="e.g. Karnataka"
                  type="text"
                  value={values.state ?? ''}
                />
              </div>

              <div className="create-event-field">
                <label htmlFor="event-type">Event classification</label>
                <select
                  id="event-type"
                  name="eventType"
                  onChange={(event) =>
                    updateValue('eventType', event.target.value)
                  }
                  value={values.eventType ?? 'sample'}
                >
                  <option value="sample">Demo / sample event</option>
                  <option value="real">Verified real event</option>
                </select>
              </div>

              <div className="create-event-field">
                <label htmlFor="event-date-status">Date status</label>
                <select
                  id="event-date-status"
                  name="dateStatus"
                  onChange={(event) =>
                    updateValue('dateStatus', event.target.value)
                  }
                  value={values.dateStatus ?? 'confirmed'}
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="tentative">Tentative</option>
                </select>
              </div>

              {values.eventType === 'real' && (
                <>
                  <div className="create-event-field create-event-field--wide">
                    <label htmlFor="event-source-name">Source name</label>
                    <input
                      id="event-source-name"
                      name="sourceName"
                      onChange={(event) =>
                        updateValue('sourceName', event.target.value)
                      }
                      placeholder="Official organiser or tourism authority"
                      type="text"
                      value={values.sourceName ?? ''}
                    />
                  </div>
                  <div className="create-event-field create-event-field--wide">
                    <label htmlFor="event-source-url">Official source URL</label>
                    <input
                      id="event-source-url"
                      name="sourceUrl"
                      onChange={(event) =>
                        updateValue('sourceUrl', event.target.value)
                      }
                      placeholder="https://..."
                      type="url"
                      value={values.sourceUrl ?? ''}
                    />
                  </div>
                  <div className="create-event-field">
                    <label htmlFor="event-verified-at">Date details verified</label>
                    <input
                      id="event-verified-at"
                      name="verifiedAt"
                      onChange={(event) =>
                        updateValue('verifiedAt', event.target.value)
                      }
                      type="date"
                      value={values.verifiedAt ?? ''}
                    />
                  </div>
                </>
              )}

              <div className="create-event-field create-event-field--wide">
                <label htmlFor="event-cover">Cover image URL or local artwork path</label>
                <input
                  id="event-cover"
                  name="coverImage"
                  onChange={(event) =>
                    updateValue('coverImage', event.target.value)
                  }
                  placeholder="/event-art/technology.svg"
                  type="text"
                  value={values.coverImage ?? ''}
                />
                <span className="create-event-field__hint">
                  Prefer a local illustration or an HTTPS image URL.
                </span>
                {values.coverImage && (
                  <img
                    alt="Selected event cover preview"
                    className="create-event-form__preview"
                    onError={(event) => {
                      event.currentTarget.src = `/event-art/${values.category ?? 'community'}.svg`
                    }}
                    src={values.coverImage}
                  />
                )}
              </div>
            </div>
          </section>

          <section
            aria-labelledby="event-schedule-title"
            className="create-event-form__section"
          >
            <div className="create-event-form__section-heading">
              <span aria-hidden="true" className="create-event-form__step">
                02
              </span>
              <div>
                <h2 id="event-schedule-title">Schedule and tickets</h2>
                <p>Set the event time, capacity, and ticket price.</p>
              </div>
            </div>

            <div className="create-event-form__grid">
              <div className="create-event-field">
                <label htmlFor="event-date">Event date</label>
                <input
                  aria-describedby={describedBy('date')}
                  aria-invalid={Boolean(fieldErrors.date)}
                  id="event-date"
                  max="9999-12-31"
                  name="date"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateValue('date', event.target.value)
                  }
                  required
                  type="date"
                  value={values.date}
                />
                <span className="create-event-field__hint" id="date-hint">
                  The event must be scheduled in the future.
                </span>
                {fieldErrors.date && (
                  <span className="create-event-field__error" id="date-error">
                    {fieldErrors.date}
                  </span>
                )}
              </div>

              <div className="create-event-field">
                <label htmlFor="event-time">Event time</label>
                <input
                  aria-describedby={describedBy('time')}
                  aria-invalid={Boolean(fieldErrors.time)}
                  id="event-time"
                  name="time"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateValue('time', event.target.value)
                  }
                  required
                  type="time"
                  value={values.time}
                />
                <span className="create-event-field__hint" id="time-hint">
                  Interpreted in your device’s local time zone.
                </span>
                {fieldErrors.time && (
                  <span className="create-event-field__error" id="time-error">
                    {fieldErrors.time}
                  </span>
                )}
              </div>

              <p className="create-event-form__timezone">
                The selected local date and time will be converted to ISO 8601
                UTC for the event service.
              </p>

              <div className="create-event-field">
                <label htmlFor="event-price">Ticket price</label>
                <input
                  aria-describedby={describedBy('ticketPrice')}
                  aria-invalid={Boolean(fieldErrors.ticketPrice)}
                  id="event-price"
                  inputMode="decimal"
                  min="0"
                  name="ticketPrice"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateValue('ticketPrice', event.target.value)
                  }
                  placeholder="0"
                  required
                  step="any"
                  type="number"
                  value={values.ticketPrice}
                />
                <span className="create-event-field__hint" id="ticketPrice-hint">
                  Enter a non-negative amount. Do not include a currency symbol.
                </span>
                {fieldErrors.ticketPrice && (
                  <span
                    className="create-event-field__error"
                    id="ticketPrice-error"
                  >
                    {fieldErrors.ticketPrice}
                  </span>
                )}
              </div>

              <div className="create-event-field">
                <label htmlFor="event-seats">Total seats</label>
                <input
                  aria-describedby={describedBy('totalSeats')}
                  aria-invalid={Boolean(fieldErrors.totalSeats)}
                  id="event-seats"
                  inputMode="numeric"
                  min="1"
                  name="totalSeats"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateValue('totalSeats', event.target.value)
                  }
                  placeholder="100"
                  required
                  step="1"
                  type="number"
                  value={values.totalSeats}
                />
                <span className="create-event-field__hint" id="totalSeats-hint">
                  Must be a positive whole number.
                </span>
                {fieldErrors.totalSeats && (
                  <span
                    className="create-event-field__error"
                    id="totalSeats-error"
                  >
                    {fieldErrors.totalSeats}
                  </span>
                )}
              </div>
            </div>
          </section>

          <div className="create-event-form__actions">
            <Link className="create-event__cancel" to="/admin/events">
              Cancel
            </Link>
            <button
              className="create-event__submit"
              disabled={createMutation.isPending}
              type="submit"
            >
              {createMutation.isPending ? (
                <>
                  <span aria-hidden="true" className="create-event__spinner" />
                  Creating event…
                </>
              ) : (
                <>
                  Create Event
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}
