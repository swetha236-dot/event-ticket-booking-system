import { z } from 'zod';
import { validateBody } from '../middleware/validate.middleware.js';

const nonEmptyText = z.string().trim().min(1);

const parseDate = (value: string | Date): Date =>
  value instanceof Date ? value : new Date(value);

const futureDate = z
  .union([z.string().trim().min(1), z.date()])
  .refine((value) => !Number.isNaN(parseDate(value).getTime()), {
    message: 'Date must be a valid date.'
  })
  .refine((value) => parseDate(value).getTime() > Date.now(), {
    message: 'Event date must be in the future.'
  });

const createEventSchema = z
  .object({
    title: nonEmptyText,
    description: nonEmptyText,
    date: futureDate,
    location: nonEmptyText,
    ticketPrice: z.number().nonnegative(),
    totalSeats: z.number().int().positive()
  })
  .strict();

export const validateCreateEvent = validateBody(createEventSchema);
