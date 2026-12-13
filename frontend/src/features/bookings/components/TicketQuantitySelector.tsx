import './TicketQuantitySelector.css'

interface TicketQuantitySelectorProps {
  value: number
  min?: number
  max: number
  disabled?: boolean
  onChange: (value: number) => void
}

export function TicketQuantitySelector({
  value,
  min = 1,
  max,
  disabled = false,
  onChange,
}: TicketQuantitySelectorProps) {
  const maximum = Math.max(min, max)

  return (
    <div
      aria-label="Ticket quantity"
      className="ticket-quantity"
      role="group"
    >
      <button
        aria-label="Decrease ticket quantity"
        className="ticket-quantity__step"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        type="button"
      >
        <span aria-hidden="true">−</span>
      </button>
      <output
        aria-label="Selected ticket quantity"
        aria-live="polite"
        className={`ticket-quantity__value ticket-quantity__value--${value % 2 === 0 ? 'even' : 'odd'}`}
      >
        {value}
      </output>
      <button
        aria-label="Increase ticket quantity"
        className="ticket-quantity__step"
        disabled={disabled || value >= maximum}
        onClick={() => onChange(Math.min(maximum, value + 1))}
        type="button"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  )
}
