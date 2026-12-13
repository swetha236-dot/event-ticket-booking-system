import type { PublicEvent } from '../types/event'

const escapeIcsText = (value: string): string =>
  value
    .replaceAll('\\', '\\\\')
    .replaceAll('\n', '\\n')
    .replaceAll(',', '\\,')
    .replaceAll(';', '\\;')

const formatIcsDate = (value: Date): string =>
  value
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z')

export function createEventIcs(event: PublicEvent): string {
  const start = new Date(event.startDate ?? event.date)
  const end =
    event.endDate
      ? new Date(event.endDate)
      : new Date(start.getTime() + 2 * 60 * 60 * 1000)
  const descriptionParts = [
    event.description,
    `Venue: ${event.venue ?? event.location}`,
    event.address ? `Address: ${event.address}` : '',
    event.eventType === 'sample'
      ? 'Demo Event - fictional EventBook sample data.'
      : '',
    event.officialEventUrl ?? event.sourceUrl ?? '',
  ]

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EventBook//India Event Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${escapeIcsText(event.id)}@eventbook.local`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(descriptionParts.filter(Boolean).join('\n'))}`,
    `LOCATION:${escapeIcsText(
      [event.venue ?? event.location, event.address, event.city, event.state]
        .filter(Boolean)
        .join(', '),
    )}`,
  ]

  const referenceUrl = event.officialEventUrl ?? event.sourceUrl
  if (referenceUrl) {
    lines.push(`URL:${escapeIcsText(referenceUrl)}`)
  }

  lines.push('END:VEVENT', 'END:VCALENDAR')
  return `${lines.join('\r\n')}\r\n`
}

export function downloadEventIcs(event: PublicEvent): void {
  const blob = new Blob([createEventIcs(event)], {
    type: 'text/calendar;charset=utf-8',
  })
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = `${(event.slug ?? event.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}.ics`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}
