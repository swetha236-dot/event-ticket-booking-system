import type { Request, RequestHandler, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';

const createValidator = (
  schema: z.ZodType,
  getInput: (req: Request) => unknown,
  onSuccess: (req: Request, res: Response, data: unknown) => void
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(getInput(req));

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: 'Request validation failed.',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message
        }))
      });
      return;
    }

    onSuccess(req, res, result.data);
    next();
  };
};

/**
 * Validates `req.body` against a Zod schema and replaces it with parsed data.
 */
export const validateBody = (schema: z.ZodType): RequestHandler =>
  createValidator(
    schema,
    (req) => req.body,
    (req, _res, data) => {
      req.body = data;
    }
  );

/**
 * Validates `req.query` against a Zod schema and stores parsed data in `res.locals.validatedQuery`.
 */
export const validateQuery = (schema: z.ZodType): RequestHandler =>
  createValidator(
    schema,
    (req) => req.query,
    (_req, res, data) => {
      res.locals.validatedQuery = data;
    }
  );

/**
 * Validates `req.params` against a Zod schema.
 */
export const validateParams = (schema: z.ZodType): RequestHandler =>
  createValidator(
    schema,
    (req) => req.params,
    () => {}
  );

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

const paginationQuerySchema = z.object({
  page: positiveIntQueryParam(1),
  limit: positiveIntQueryParam(10, 100)
});

/**
 * Validates standard `page` and `limit` pagination query parameters.
 */
export const validatePaginationQuery = validateQuery(paginationQuerySchema);

/**
 * Creates a route `:id` validator enforcing a 24-character hex MongoDB ObjectId.
 */
export const validateObjectIdParam = (message: string): RequestHandler =>
  validateParams(
    z.object({
      id: z
        .string()
        .refine(
          (value) =>
            /^[a-fA-F0-9]{24}$/.test(value) && mongoose.isValidObjectId(value),
          { message }
        )
    })
  );
