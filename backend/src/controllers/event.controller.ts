import type { RequestHandler } from 'express';
import mongoose from 'mongoose';
import {
  createEvent,
  listUpcomingEvents,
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
export const listEventsHandler: RequestHandler = async (req, res, next) => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const result = await listUpcomingEvents(page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
