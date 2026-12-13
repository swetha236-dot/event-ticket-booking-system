import { useEffect, useState } from 'react'
import './ProfilePage.css'

interface NotificationPreferences {
  bookingConfirmations: boolean
  eventReminders: boolean
  recommendations: boolean
  emailUpdates: boolean
}

const storageKey = 'eventbook.notification-preferences'
const defaultPreferences: NotificationPreferences = {
  bookingConfirmations: false,
  eventReminders: false,
  recommendations: false,
  emailUpdates: false,
}

function isPreferences(value: unknown): value is NotificationPreferences {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const record = value as Record<string, unknown>
  return (
    Object.keys(defaultPreferences) as Array<keyof NotificationPreferences>
  ).every((key) => typeof record[key] === 'boolean')
}

function readPreferences(): NotificationPreferences {
  const stored = window.localStorage.getItem(storageKey)
  if (!stored) {
    return defaultPreferences
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    return isPreferences(parsed) ? parsed : defaultPreferences
  } catch {
    window.localStorage.removeItem(storageKey)
    return defaultPreferences
  }
}

const preferenceFields: Array<{
  key: keyof NotificationPreferences
  title: string
  description: string
}> = [
  {
    key: 'bookingConfirmations',
    title: 'Booking confirmations',
    description: 'Preference for notices after a booking is confirmed.',
  },
  {
    key: 'eventReminders',
    title: 'Event reminders',
    description: 'Preference for reminders before an event date.',
  },
  {
    key: 'recommendations',
    title: 'Event recommendations',
    description: 'Preference for updates about upcoming events.',
  },
  {
    key: 'emailUpdates',
    title: 'Email updates',
    description: 'Preference for receiving updates by email.',
  },
]

export function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState(readPreferences)

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(preferences))
  }, [preferences])

  return (
    <section aria-labelledby="notification-settings-title" className="profile-page">
      <header className="profile-page__header">
        <p className="profile-eyebrow">ACCOUNT PREFERENCES</p>
        <h1 id="notification-settings-title">Notifications</h1>
        <p>Choose the kinds of updates you would like to receive.</p>
      </header>

      <div className="notification-preferences">
        {preferenceFields.map(({ description, key, title }) => (
          <label className="notification-preference" key={key}>
            <span>
              <strong>{title}</strong>
              <small>{description}</small>
            </span>
            <input
              aria-label={title}
              checked={preferences[key]}
              onChange={(event) =>
                setPreferences((current) => ({
                  ...current,
                  [key]: event.target.checked,
                }))
              }
              role="switch"
              type="checkbox"
            />
          </label>
        ))}
      </div>

      <p className="notification-preferences__notice" role="note">
        These preferences are stored only in this browser. The current backend
        does not send push or email notifications and does not sync these
        settings to your account.
      </p>
    </section>
  )
}
