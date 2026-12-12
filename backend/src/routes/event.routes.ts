import { Router } from 'express';
import {
  createEventHandler,
  getEventByIdHandler,
  listEventsHandler,
  updateEventHandler
} from '../controllers/event.controller.js';
import authMiddleware, { requireAdmin } from '../middleware/auth.middleware.js';
import {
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
eventRouter.delete('/:id', authMiddleware, requireAdmin, (_req, res) => {
  res.status(501).json({
    success: false,
    message: 'Not implemented.'
  });
});

export default eventRouter;
