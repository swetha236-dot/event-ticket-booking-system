import { z } from 'zod';
import {
  validateBody,
  validateObjectIdParam,
  validatePaginationQuery
} from '../middleware/validate.middleware.js';

const bookTicketsSchema = z
  .object({
    tickets: z.number().int().positive()
  })
  .strict();

export const validateBookTickets = validateBody(bookTicketsSchema);
export const validateListBookingsQuery = validatePaginationQuery;
export const validateBookingIdParam =
  validateObjectIdParam('Invalid booking ID.');
