import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { NotificationSettingsPage } from './NotificationSettingsPage'

const storageKey = 'eventbook.notification-preferences'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
})

describe('NotificationSettingsPage', () => {
  it('stores preferences locally and explains that they are not sent to the backend', async () => {
    const user = userEvent.setup()
    render(<NotificationSettingsPage />)

    const reminders = screen.getByRole('switch', { name: 'Event reminders' })
    expect(reminders).not.toBeChecked()
    await user.click(reminders)

    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(storageKey) ?? '{}')).toEqual({
        bookingConfirmations: false,
        eventReminders: true,
        recommendations: false,
        emailUpdates: false,
      })
    })
    expect(screen.getByRole('note')).toHaveTextContent(
      'does not sync these settings to your account',
    )
  })

  it('replaces malformed stored settings with defaults', async () => {
    window.localStorage.setItem(storageKey, '{not json')
    render(<NotificationSettingsPage />)

    expect(
      screen.getByRole('switch', { name: 'Booking confirmations' }),
    ).not.toBeChecked()
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(storageKey) ?? '{}')).toEqual({
        bookingConfirmations: false,
        eventReminders: false,
        recommendations: false,
        emailUpdates: false,
      })
    })
  })
})
