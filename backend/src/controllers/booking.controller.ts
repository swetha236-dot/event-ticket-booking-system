import type { RequestHandler } from 'express';
import mongoose from 'mongoose';
import { bookEventTickets } from '../services/booking.service.js';

/**
 * Handles POST /api/events/:id/book to book tickets for the authenticated user.
 */
export const bookTicketsHandler: RequestHandler<
  { id: string },
  unknown,
  { tickets: number }
> = async (req, res, next) => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== 'string' || !mongoose.isValidObjectId(userId)) {
    res.status(401).json({
      success: false,
      message: 'The bearer token is invalid.'
    });
    return;
  }

  try {
    const result = await bookEventTickets(req.params.id, userId, req.body.tickets);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
