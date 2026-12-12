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
