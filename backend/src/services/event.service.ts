import Event, { type EventStatus } from '../models/event.model.js';

export interface CreateEventInput {
  title: string;
  description: string;
  date: string | Date;
  location: string;
  ticketPrice: number;
  totalSeats: number;
}

export interface PublicEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  status: EventStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UpcomingEventsResult {
  events: PublicEvent[];
  pagination: PaginationMeta;
}

export class EventError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = 'EventError';
  }
}

const MAX_EVENT_UPDATE_ATTEMPTS = 5;

interface EventRecord {
  _id: { toString(): string };
  title: string;
  description: string;
  date: Date;
  location: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  status: EventStatus;
  createdBy: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
}

const toPublicEvent = (event: EventRecord): PublicEvent => ({
  id: event._id.toString(),
  title: event.title,
  description: event.description,
  date: event.date.toISOString(),
  location: event.location,
  ticketPrice: event.ticketPrice,
  totalSeats: event.totalSeats,
  availableSeats: event.availableSeats,
  status: event.status,
  createdBy: event.createdBy.toString(),
  createdAt: event.createdAt.toISOString(),
  updatedAt: event.updatedAt.toISOString()
});

/**
 * Persists a new event created by an administrator.
 */
export const createEvent = async (
  input: CreateEventInput,
  createdBy: string
): Promise<PublicEvent> => {
  const event = await Event.create({
    title: input.title,
    description: input.description,
    date: new Date(input.date),
    location: input.location,
    ticketPrice: input.ticketPrice,
    totalSeats: input.totalSeats,
    availableSeats: input.totalSeats,
    status: 'upcoming',
    createdBy
  });

  return toPublicEvent(event);
};

/**
 * Lists upcoming, non-cancelled events sorted by ascending date with pagination.
 */
export const listUpcomingEvents = async (
  page = 1,
  limit = 10
): Promise<UpcomingEventsResult> => {
  const filter = {
    status: 'upcoming' as const,
    date: { $gt: new Date() }
  };

  const [total, events] = await Promise.all([
    Event.countDocuments(filter),
    Event.find(filter)
      .sort({ date: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
  ]);

  return {
    events: events.map(toPublicEvent),
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit)
    }
  };
};

/**
 * Retrieves a single event by its MongoDB ObjectId.
 */
export const getEventById = async (
  eventId: string
): Promise<PublicEvent | null> => {
  const event = await Event.findById(eventId);
  return event ? toPublicEvent(event) : null;
};

/**
 * Updates an existing event while preserving booked seat inventory.
 */
export const updateEventById = async (
  eventId: string,
  input: CreateEventInput
): Promise<PublicEvent | null> => {
  for (let attempt = 0; attempt < MAX_EVENT_UPDATE_ATTEMPTS; attempt += 1) {
    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      return null;
    }

    const bookedSeats =
      existingEvent.totalSeats - existingEvent.availableSeats;

    if (input.totalSeats < bookedSeats) {
      throw new EventError(
        'Total seats cannot be less than already booked seats.',
        409
      );
    }

    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        totalSeats: existingEvent.totalSeats,
        availableSeats: existingEvent.availableSeats
      },
      {
        $set: {
          title: input.title,
          description: input.description,
          date: new Date(input.date),
          location: input.location,
          ticketPrice: input.ticketPrice,
          totalSeats: input.totalSeats,
          availableSeats: input.totalSeats - bookedSeats
        }
      },
      { returnDocument: 'after', runValidators: true }
    );

    if (updatedEvent) {
      return toPublicEvent(updatedEvent);
    }
  }

  throw new EventError(
    'Event inventory changed while it was being updated. Please try again.',
    409
  );
};

/**
 * Soft-cancels an event by updating its status to cancelled.
 */
export const cancelEventById = async (
  eventId: string
): Promise<PublicEvent | null> => {
  const cancelledEvent = await Event.findOneAndUpdate(
    { _id: eventId, status: 'upcoming' },
    { $set: { status: 'cancelled' } },
    { returnDocument: 'after' }
  );

  if (cancelledEvent) {
    return toPublicEvent(cancelledEvent);
  }

  const existingEvent = await Event.findById(eventId).select('_id');
  if (!existingEvent) {
    return null;
  }

  throw new EventError('Event is already cancelled.', 409);
};

/**
 * Atomically adds seat capacity to an upcoming event while preserving booked seats.
 */
export const addSeatsToEvent = async (
  eventId: string,
  seats: number
): Promise<PublicEvent | null> => {
  const updatedEvent = await Event.findOneAndUpdate(
    { _id: eventId, status: 'upcoming' },
    { $inc: { totalSeats: seats, availableSeats: seats } },
    { returnDocument: 'after' }
  );

  if (!updatedEvent) {
    const existing = await Event.findById(eventId).select('status');

    if (!existing) {
      return null;
    }

    throw new EventError('Cannot add seats to a cancelled event.', 409);
  }

  return toPublicEvent(updatedEvent);
};
