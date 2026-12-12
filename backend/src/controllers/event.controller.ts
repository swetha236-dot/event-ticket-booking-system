import type { RequestHandler, Response } from 'express';
import mongoose from 'mongoose';
import {
  addSeatsToEvent,
  cancelEventById,
  createEvent,
  getEventById,
  listUpcomingEvents,
  updateEventById,
  type CreateEventInput,
  type PublicEvent
} from '../services/event.service.js';

const sendEventOrNotFound = (
  res: Response,
  event: PublicEvent | null
): void => {
  if (!event) {
    res.status(404).json({ success: false, message: 'Event not found.' });
    return;
  }

  res.status(200).json({ success: true, data: { event } });
};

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
    sendEventOrNotFound(res, event);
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
    sendEventOrNotFound(res, event);
  } catch (error) {
    next(error);
  }
};

/**
 * Handles DELETE /api/events/:id to soft-cancel an event for an admin.
 */
export const cancelEventHandler: RequestHandler<{ id: string }> = async (
  req,
  res,
  next
) => {
  try {
    const event = await cancelEventById(req.params.id);
    sendEventOrNotFound(res, event);
  } catch (error) {
    next(error);
  }
};

/**
 * Handles POST /api/events/:id/add-seats to increase seat capacity for an admin.
 */
export const addSeatsHandler: RequestHandler<
  { id: string },
  unknown,
  { seats: number }
> = async (req, res, next) => {
  try {
    const event = await addSeatsToEvent(req.params.id, req.body.seats);
    sendEventOrNotFound(res, event);
  } catch (error) {
    next(error);
  }
};
