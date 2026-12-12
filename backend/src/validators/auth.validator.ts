import { z } from 'zod';
import { validateBody } from '../middleware/validate.middleware.js';

const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254),
    password: z
      .string()
      .min(8)
      .max(72)
      .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
        message: 'Password must be no more than 72 bytes.'
      })
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(72)
  })
  .strict();

export const validateRegister = validateBody(registerSchema);
export const validateLogin = validateBody(loginSchema);
