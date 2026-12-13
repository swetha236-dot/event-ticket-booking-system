import { describe, expect, it } from 'vitest'
import {
  prepareCreateEventInput,
  type CreateEventFormValues,
} from './createEventValidation'

const validValues: CreateEventFormValues = {
  title: '  Product Design Summit  ',
  description: '  A day for product teams.  ',
  date: '2099-08-03',
  time: '14:30',
  location: '  North Hall  ',
  ticketPrice: '0',
  totalSeats: '120',
}

describe('prepareCreateEventInput', () => {
  it('trims text and converts the local date and time to an ISO UTC value', () => {
    const result = prepareCreateEventInput(validValues, Date.parse('2099-01-01'))

    expect(result.errors).toEqual({})
    expect(result.input).toEqual({
      title: 'Product Design Summit',
      description: 'A day for product teams.',
      date: new Date('2099-08-03T14:30').toISOString(),
      location: 'North Hall',
      ticketPrice: 0,
      totalSeats: 120,
    })
  })

  it('requires every field and rejects whitespace-only text', () => {
    const result = prepareCreateEventInput({
      ...validValues,
      title: '  ',
      description: '',
      date: '',
      time: '',
      location: ' ',
      ticketPrice: '',
      totalSeats: '',
    })

    expect(result.input).toBeUndefined()
    expect(result.errors).toEqual({
      title: 'Enter an event title.',
      description: 'Enter an event description.',
      date: 'Choose an event date.',
      time: 'Choose an event time.',
      location: 'Enter a venue or location.',
      ticketPrice: 'Enter a ticket price.',
      totalSeats: 'Enter the total seat capacity.',
    })
  })

  it('rejects invalid and past event date-times', () => {
    expect(
      prepareCreateEventInput({
        ...validValues,
        date: '2099-02-31',
      }).errors.date,
    ).toBe('Enter a valid event date and time.')

    expect(
      prepareCreateEventInput({
        ...validValues,
        date: '2000-01-01',
      }).errors.date,
    ).toBe('Choose a date and time in the future.')
  })

  it('requires a non-negative price and positive integer seat capacity', () => {
    const result = prepareCreateEventInput({
      ...validValues,
      ticketPrice: '-1',
      totalSeats: '1.5',
    })

    expect(result.input).toBeUndefined()
    expect(result.errors.ticketPrice).toBe(
      'Ticket price must be zero or more.',
    )
    expect(result.errors.totalSeats).toBe(
      'Total seats must be a positive whole number.',
    )
  })

  it('accepts a future event, a zero price, and one seat', () => {
    const result = prepareCreateEventInput(
      {
        ...validValues,
        ticketPrice: '0',
        totalSeats: '1',
      },
      Date.parse('2099-01-01'),
    )

    expect(result.errors).toEqual({})
    expect(result.input?.ticketPrice).toBe(0)
    expect(result.input?.totalSeats).toBe(1)
  })
})
