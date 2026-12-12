import { Router } from 'express';
import { bookTicketsHandler } from '../controllers/booking.controller.js';
import {
  addSeatsHandler,
  cancelEventHandler,
  createEventHandler,
  getEventByIdHandler,
  listEventsHandler,
  updateEventHandler
} from '../controllers/event.controller.js';
import authMiddleware, { requireAdmin } from '../middleware/auth.middleware.js';
import { validateBookTickets } from '../validators/booking.validator.js';
import {
  validateAddSeats,
  validateCreateEvent,
  validateEventIdParam,
  validateListEventsQuery,
  validateUpdateEvent
} from '../validators/event.validator.js';

const eventRouter = Router();

eventRouter.get('/', validateListEventsQuery, listEventsHandler);
eventRouter.get('/:id', validateEventIdParam, getEventByIdHandler);
eventRouter.post(
  '/',
  authMiddleware,
  requireAdmin,
  validateCreateEvent,
  createEventHandler
);
eventRouter.put(
  '/:id',
  authMiddleware,
  requireAdmin,
  validateEventIdParam,
  validateUpdateEvent,
  updateEventHandler
);
eventRouter.delete(
  '/:id',
  authMiddleware,
  requireAdmin,
  validateEventIdParam,
  cancelEventHandler
);
eventRouter.post(
  '/:id/book',
  authMiddleware,
  validateEventIdParam,
  validateBookTickets,
  bookTicketsHandler
);
eventRouter.post(
  '/:id/add-seats',
  authMiddleware,
  requireAdmin,
  validateEventIdParam,
  validateAddSeats,
  addSeatsHandler
);

export default eventRouter;
