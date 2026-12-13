import mongoose from 'mongoose';
import Booking, { type BookingStatus } from '../models/booking.model.js';
import Event, { type EventStatus } from '../models/event.model.js';
import { EventError, type PaginationMeta } from './event.service.js';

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

export interface BookingEventDetails {
  id: string;
  title: string;
  date: string;
  location: string;
  status: EventStatus;
}

export interface UserBookingItem {
  id: string;
  eventId: string;
  event: BookingEventDetails | null;
  tickets: number;
  ticketPrice: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MyBookingsResult {
  bookings: UserBookingItem[];
  pagination: PaginationMeta;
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
  now: Date,
  session: mongoose.ClientSession
): Promise<never> => {
  const event = await Event.findById(eventId)
    .select('status date')
    .session(session);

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
  const session = await mongoose.startSession();
  let bookingResult: BookTicketsResult | undefined;
  try {
    await session.withTransaction(async () => {
      const now = new Date();
      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: eventId,
          status: 'upcoming',
          date: { $gt: now },
          availableSeats: { $gte: tickets }
        },
        { $inc: { availableSeats: -tickets } },
        { returnDocument: 'after', session }
      );

      if (!updatedEvent) {
        await resolveBookingFailure(eventId, now, session);
        return;
      }

      const [booking] = await Booking.create(
        [
          {
            user: userId,
            event: updatedEvent._id,
            tickets,
            ticketPrice: updatedEvent.ticketPrice,
            totalPrice: tickets * updatedEvent.ticketPrice,
            status: 'confirmed'
          }
        ],
        { session }
      );

      bookingResult = {
        booking: toPublicBooking(booking),
        availableSeats: updatedEvent.availableSeats
      };
    });

    if (!bookingResult) {
      throw new Error('Booking transaction completed without a result.');
    }

    return bookingResult;
  } finally {
    await session.endSession();
  }
};

interface PopulatedEventFields {
  _id: { toString(): string };
  title: string;
  date: Date;
  location: string;
  status: EventStatus;
}

const isPopulatedEvent = (value: unknown): value is PopulatedEventFields =>
  typeof value === 'object' &&
  value !== null &&
  '_id' in value &&
  'title' in value &&
  'date' in value &&
  'location' in value &&
  'status' in value;

/**
 * Lists bookings belonging to the authenticated user sorted newest-first with event details.
 */
export const listUserBookings = async (
  userId: string,
  page = 1,
  limit = 10
): Promise<MyBookingsResult> => {
  const filter = { user: userId };

  const [total, bookings] = await Promise.all([
    Booking.countDocuments(filter),
    Booking.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('event', 'title date location status')
  ]);

  return {
    bookings: bookings.map((booking) => {
      const populatedEvent = booking.event as unknown;
      const rawEventId = booking.populated('event') as
        | { toString(): string }
        | undefined;
      const eventDetails = isPopulatedEvent(populatedEvent)
        ? {
            id: populatedEvent._id.toString(),
            title: populatedEvent.title,
            date: populatedEvent.date.toISOString(),
            location: populatedEvent.location,
            status: populatedEvent.status
          }
        : null;

      return {
        id: booking._id.toString(),
        eventId: eventDetails?.id ?? rawEventId?.toString() ?? '',
        event: eventDetails,
        tickets: booking.tickets,
        ticketPrice: booking.ticketPrice,
        totalPrice: booking.totalPrice,
        status: booking.status,
        createdAt: booking.createdAt.toISOString(),
        updatedAt: booking.updatedAt.toISOString()
      };
    }),
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit)
    }
  };
};

/**
 * Atomically transitions a confirmed booking to cancelled and restores event seats.
 */
export const cancelUserBooking = async (
  bookingId: string,
  userId: string
): Promise<BookTicketsResult> => {
  const session = await mongoose.startSession();
  let cancellationResult: BookTicketsResult | undefined;
  try {
    await session.withTransaction(async () => {
      const existingBooking = await Booking.findById(bookingId)
        .select('user event status')
        .session(session);

      if (!existingBooking) {
        throw new EventError('Booking not found.', 404);
      }

      if (existingBooking.user.toString() !== userId) {
        throw new EventError(
          'You do not have permission to cancel this booking.',
          403
        );
      }

      if (existingBooking.status === 'cancelled') {
        throw new EventError('Booking is already cancelled.', 409);
      }

      const existingEvent = await Event.findById(existingBooking.event)
        .select('date')
        .session(session);

      if (existingEvent && existingEvent.date.getTime() <= Date.now()) {
        throw new EventError(
          'Cannot cancel a booking after the event has started.',
          409
        );
      }

      const cancelledBooking = await Booking.findOneAndUpdate(
        { _id: bookingId, user: userId, status: 'confirmed' },
        { $set: { status: 'cancelled' } },
        { returnDocument: 'after', session }
      );

      if (!cancelledBooking) {
        throw new EventError('Booking is already cancelled.', 409);
      }

      let availableSeats = 0;
      if (existingEvent) {
        const updatedEvent = await Event.findOneAndUpdate(
          {
            _id: cancelledBooking.event,
            $expr: {
              $lte: [
                { $add: ['$availableSeats', cancelledBooking.tickets] },
                '$totalSeats'
              ]
            }
          },
          { $inc: { availableSeats: cancelledBooking.tickets } },
          { returnDocument: 'after', session }
        );

        if (!updatedEvent) {
          throw new EventError(
            'Event seat inventory could not be restored.',
            409
          );
        }

        availableSeats = updatedEvent.availableSeats;
      }

      cancellationResult = {
        booking: toPublicBooking(cancelledBooking),
        availableSeats
      };
    });

    if (!cancellationResult) {
      throw new Error('Booking cancellation transaction completed without a result.');
    }

    return cancellationResult;
  } finally {
    await session.endSession();
  }
};
