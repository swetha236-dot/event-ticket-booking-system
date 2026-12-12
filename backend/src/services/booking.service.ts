import Booking, { type BookingStatus } from '../models/booking.model.js';
import Event from '../models/event.model.js';
import { EventError } from './event.service.js';

export interface PublicBooking {
  id: string;
  user: string;
  event: string;
  tickets: number;
  ticketPrice: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookTicketsResult {
  booking: PublicBooking;
  availableSeats: number;
}

interface BookingRecord {
  _id: { toString(): string };
  user: { toString(): string };
  event: { toString(): string };
  tickets: number;
  ticketPrice: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const toPublicBooking = (booking: BookingRecord): PublicBooking => ({
  id: booking._id.toString(),
  user: booking.user.toString(),
  event: booking.event.toString(),
  tickets: booking.tickets,
  ticketPrice: booking.ticketPrice,
  totalPrice: booking.totalPrice,
  status: booking.status,
  createdAt: booking.createdAt.toISOString(),
  updatedAt: booking.updatedAt.toISOString()
});

const resolveBookingFailure = async (
  eventId: string,
  now: Date
): Promise<never> => {
  const event = await Event.findById(eventId).select('status date');

  if (!event) {
    throw new EventError('Event not found.', 404);
  }

  if (event.status === 'cancelled') {
    throw new EventError('Cancelled events cannot be booked.', 409);
  }

  if (event.date.getTime() <= now.getTime()) {
    throw new EventError('Past events cannot be booked.', 409);
  }

  throw new EventError('Not enough seats available.', 409);
};

/**
 * Atomically reserves seats on an upcoming event and creates a confirmed booking.
 */
export const bookEventTickets = async (
  eventId: string,
  userId: string,
  tickets: number
): Promise<BookTicketsResult> => {
  const now = new Date();
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'upcoming',
      date: { $gt: now },
      availableSeats: { $gte: tickets }
    },
    { $inc: { availableSeats: -tickets } },
    { returnDocument: 'after' }
  );

  if (!updatedEvent) {
    return resolveBookingFailure(eventId, now);
  }

  try {
    const booking = await Booking.create({
      user: userId,
      event: updatedEvent._id,
      tickets,
      ticketPrice: updatedEvent.ticketPrice,
      totalPrice: tickets * updatedEvent.ticketPrice,
      status: 'confirmed'
    });

    return {
      booking: toPublicBooking(booking),
      availableSeats: updatedEvent.availableSeats
    };
  } catch (error) {
    // Guard against restoring seats beyond totalSeats (e.g., concurrent capacity edits).
    await Event.updateOne(
      {
        _id: updatedEvent._id,
        $expr: {
          $lte: [{ $add: ['$availableSeats', tickets] }, '$totalSeats']
        }
      },
      { $inc: { availableSeats: tickets } }
    ).catch(() => {});

    throw error;
  }
};
