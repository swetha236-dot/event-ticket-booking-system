import { Router } from 'express';
import {
  cancelBookingHandler,
  listMyBookingsHandler
} from '../controllers/booking.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import {
  validateBookingIdParam,
  validateListBookingsQuery
} from '../validators/booking.validator.js';

const bookingRouter = Router();

bookingRouter.get(
  '/me',
  authMiddleware,
  validateListBookingsQuery,
  listMyBookingsHandler
);
bookingRouter.post(
  '/:id/cancel',
  authMiddleware,
  validateBookingIdParam,
  cancelBookingHandler
);

export default bookingRouter;
