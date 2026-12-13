import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TicketQuantitySelector } from './TicketQuantitySelector'

afterEach(cleanup)

describe('TicketQuantitySelector', () => {
  it('increments the selected ticket quantity', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <TicketQuantitySelector max={4} onChange={onChange} value={1} />,
    )

    await user.click(
      screen.getByRole('button', { name: 'Increase ticket quantity' }),
    )

    expect(onChange).toHaveBeenCalledWith(2)
  })

  it('decrements the selected ticket quantity without going below one', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(
      <TicketQuantitySelector max={4} onChange={onChange} value={2} />,
    )

    await user.click(
      screen.getByRole('button', { name: 'Decrease ticket quantity' }),
    )
    expect(onChange).toHaveBeenCalledWith(1)

    rerender(
      <TicketQuantitySelector max={4} onChange={onChange} value={1} />,
    )
    expect(
      screen.getByRole('button', { name: 'Decrease ticket quantity' }),
    ).toBeDisabled()
  })

  it('disables increment at the available-seat limit', async () => {
    const onChange = vi.fn()
    render(
      <TicketQuantitySelector max={2} onChange={onChange} value={2} />,
    )

    expect(
      screen.getByRole('button', { name: 'Increase ticket quantity' }),
    ).toBeDisabled()
  })

  it('disables both quantity controls while booking is unavailable', () => {
    render(
      <TicketQuantitySelector
        disabled
        max={4}
        onChange={vi.fn()}
        value={1}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Decrease ticket quantity' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Increase ticket quantity' }),
    ).toBeDisabled()
  })
})
