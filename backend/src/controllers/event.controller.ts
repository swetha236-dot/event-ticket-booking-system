import type { RequestHandler } from 'express';
import mongoose from 'mongoose';
import {
  createEvent,
  getEventById,
  listUpcomingEvents,
  updateEventById,
  type CreateEventInput
} from '../services/event.service.js';

/**
 * Handles POST /api/events to create a new event for the authenticated admin.
 */
export const createEventHandler: RequestHandler<
  Record<string, string>,
  unknown,
  CreateEventInput
> = async (req, res, next) => {
  const createdBy: unknown = res.locals.userId;

  if (typeof createdBy !== 'string' || !mongoose.isValidObjectId(createdBy)) {
    res.status(401).json({
      success: false,
      message: 'The bearer token is invalid.'
    });
    return;
  }

  try {
    const event = await createEvent(req.body, createdBy);
    res.status(201).json({ success: true, data: { event } });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles GET /api/events to list public upcoming events.
 */
export const listEventsHandler: RequestHandler = async (_req, res, next) => {
  try {
    const query = res.locals.validatedQuery as
      | { page?: number; limit?: number }
      | undefined;
    const result = await listUpcomingEvents(query?.page, query?.limit);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles GET /api/events/:id to return details for a single event.
 */
export const getEventByIdHandler: RequestHandler<{ id: string }> = async (
  req,
  res,
  next
) => {
  try {
    const event = await getEventById(req.params.id);

    if (!event) {
      res.status(404).json({ success: false, message: 'Event not found.' });
      return;
    }

    res.status(200).json({ success: true, data: { event } });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles PUT /api/events/:id to update an existing event for an admin.
 */
export const updateEventHandler: RequestHandler<
  { id: string },
  unknown,
  CreateEventInput
> = async (req, res, next) => {
  try {
    const event = await updateEventById(req.params.id, req.body);

    if (!event) {
      res.status(404).json({ success: false, message: 'Event not found.' });
      return;
    }

    res.status(200).json({ success: true, data: { event } });
  } catch (error) {
    next(error);
  }
};
