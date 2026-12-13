import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { EventCard } from './EventCard'
import type { PublicEvent } from '../types/event'

const event: PublicEvent = {
  id: 'event-1',
  title: 'Future Summit',
  description: 'A day of talks, ideas, and shared learning.',
  date: '2030-07-14T12:00:00.000Z',
  location: 'Bengaluru',
  ticketPrice: 499,
  totalSeats: 200,
  availableSeats: 74,
  status: 'upcoming',
  createdBy: 'admin-1',
  createdAt: '2029-01-01T00:00:00.000Z',
  updatedAt: '2029-01-01T00:00:00.000Z',
}

describe('EventCard', () => {
  it('renders backend event details and links to the event route', () => {
    const { container } = render(
      <MemoryRouter>
        <EventCard event={event} />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Future Summit' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('A day of talks, ideas, and shared learning.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Bengaluru')).toBeInTheDocument()
    expect(screen.getByText('74 of 200 seats')).toBeInTheDocument()
    expect(container.querySelectorAll('time')).toHaveLength(2)
    expect(
      screen.getByRole('link', { name: 'View details for Future Summit' }),
    ).toHaveAttribute('href', '/events/event-1')
    expect(screen.getByText('499 per ticket')).toBeInTheDocument()
  })
})
