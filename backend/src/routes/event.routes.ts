import { Router } from 'express';
import {
  createEventHandler,
  listEventsHandler
} from '../controllers/event.controller.js';
import authMiddleware, { requireAdmin } from '../middleware/auth.middleware.js';
import { validateCreateEvent } from '../validators/event.validator.js';

const eventRouter = Router();

eventRouter.get('/', listEventsHandler);
eventRouter.post(
  '/',
  authMiddleware,
  requireAdmin,
  validateCreateEvent,
  createEventHandler
);

export default eventRouter;
