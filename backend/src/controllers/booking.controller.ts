import type { RequestHandler, Response } from 'express';
import mongoose from 'mongoose';
import {
  bookEventTickets,
  cancelUserBooking,
  listUserBookings
} from '../services/booking.service.js';

const getAuthenticatedUserId = (res: Response): string | null => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== 'string' || !mongoose.isValidObjectId(userId)) {
    res.status(401).json({
      success: false,
      message: 'The bearer token is invalid.'
    });
    return null;
  }

  return userId;
};

/**
 * Handles POST /api/events/:id/book to book tickets for the authenticated user.
 */
export const bookTicketsHandler: RequestHandler<
  { id: string },
  unknown,
  { tickets: number }
> = async (req, res, next) => {
  const userId = getAuthenticatedUserId(res);
  if (!userId) {
    return;
  }

  try {
    const result = await bookEventTickets(req.params.id, userId, req.body.tickets);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles GET /api/bookings/me to list bookings owned by the authenticated user.
 */
export const listMyBookingsHandler: RequestHandler = async (_req, res, next) => {
  const userId = getAuthenticatedUserId(res);
  if (!userId) {
    return;
  }

  try {
    const query = res.locals.validatedQuery as
      | { page?: number; limit?: number }
      | undefined;
    const result = await listUserBookings(userId, query?.page, query?.limit);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles POST /api/bookings/:id/cancel to cancel a user's confirmed booking.
 */
export const cancelBookingHandler: RequestHandler<{ id: string }> = async (
  req,
  res,
  next
) => {
  const userId = getAuthenticatedUserId(res);
  if (!userId) {
    return;
  }

  try {
    const result = await cancelUserBooking(req.params.id, userId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
