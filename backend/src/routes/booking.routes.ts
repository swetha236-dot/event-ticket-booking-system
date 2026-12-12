import { Router } from 'express';
import { listMyBookingsHandler } from '../controllers/booking.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import { validateListBookingsQuery } from '../validators/booking.validator.js';

const bookingRouter = Router();

bookingRouter.get(
  '/me',
  authMiddleware,
  validateListBookingsQuery,
  listMyBookingsHandler
);

export default bookingRouter;
