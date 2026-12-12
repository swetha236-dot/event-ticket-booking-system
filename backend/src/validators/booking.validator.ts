import { z } from 'zod';
import {
  validateBody,
  validatePaginationQuery
} from '../middleware/validate.middleware.js';

const bookTicketsSchema = z
  .object({
    tickets: z.number().int().positive()
  })
  .strict();

export const validateBookTickets = validateBody(bookTicketsSchema);
export const validateListBookingsQuery = validatePaginationQuery;
