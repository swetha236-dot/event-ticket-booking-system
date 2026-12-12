import mongoose from 'mongoose';
import { z } from 'zod';
import {
  validateBody,
  validateParams,
  validateQuery
} from '../middleware/validate.middleware.js';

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

const positiveIntQueryParam = (defaultValue: number, max?: number) =>
  z.preprocess(
    (value) => (value === undefined ? String(defaultValue) : value),
    z
      .string()
      .regex(/^[1-9]\d*$/, 'Must be a positive integer.')
      .transform(Number)
      .refine((num) => max === undefined || num <= max, {
        message: `Must be at most ${max}.`
      })
  );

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

const listEventsQuerySchema = z.object({
  page: positiveIntQueryParam(1),
  limit: positiveIntQueryParam(10, 100)
});

const eventIdParamsSchema = z.object({
  id: z
    .string()
    .refine(
      (value) => /^[a-fA-F0-9]{24}$/.test(value) && mongoose.isValidObjectId(value),
      { message: 'Invalid event ID.' }
    )
});

const addSeatsSchema = z
  .object({
    seats: z.number().int().positive()
  })
  .strict();

export const validateCreateEvent = validateBody(createEventSchema);
export const validateUpdateEvent = validateBody(createEventSchema);
export const validateAddSeats = validateBody(addSeatsSchema);
export const validateListEventsQuery = validateQuery(listEventsQuerySchema);
export const validateEventIdParam = validateParams(eventIdParamsSchema);

