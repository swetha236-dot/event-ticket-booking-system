import { z } from 'zod';
import { validateBody } from '../middleware/validate.middleware.js';

const bookTicketsSchema = z.object({
  tickets: z.number()
});

export const validateBookTickets = validateBody(bookTicketsSchema);
