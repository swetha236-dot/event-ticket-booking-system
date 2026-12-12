import type { NextFunction, Request, RequestHandler, Response } from 'express';
import {
  AuthError,
  getCurrentUser,
  loginUser,
  registerUser,
  type LoginInput,
  type RegisterInput
} from '../services/auth.service.js';

const handleError = (
  error: unknown,
  res: Response,
  next: NextFunction
): void => {
  if (error instanceof AuthError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
    return;
  }

  next(error);
};

export const register: RequestHandler<
  Record<string, string>,
  unknown,
  RegisterInput
> = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    handleError(error, res, next);
  }
};

export const login: RequestHandler<
  Record<string, string>,
  unknown,
  LoginInput
> = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    handleError(error, res, next);
  }
};

export const currentUser: RequestHandler = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== 'string') {
    res.status(401).json({
      success: false,
      message: 'The bearer token is invalid.'
    });
    return;
  }

  try {
    const user = await getCurrentUser(userId);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    handleError(error, res, next);
  }
};
