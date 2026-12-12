
import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../services/auth.service.js';

const extractBearerToken = (
  authorizationHeader: string | undefined
): string => {
  const match = authorizationHeader?.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() ?? '';
};

const authMiddleware: RequestHandler = (req, res, next) => {
  const token = extractBearerToken(req.header('authorization'));

  // Check whether the Bearer token exists.
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'A bearer token is required.',
    });
    return;
  }

  // Retrieve the JWT secret securely.
  let secret: string;

  try {
    secret = getJwtSecret();
  } catch (error) {
    next(error);
    return;
  }

  // Verify the JWT token.
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ['HS256'],
    });

    // Validate the token payload.
    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      !payload.sub.trim()
    ) {
      res.status(401).json({
        success: false,
        message: 'The bearer token is invalid.',
      });
      return;
    }

    // Store authenticated user information.
    res.locals.userId = payload.sub.trim();

    if (payload.role === 'user' || payload.role === 'admin') {
      res.locals.userRole = payload.role;
    }

    next();
  } catch (error) {
    // Handle invalid, expired and not-yet-valid JWT tokens.
    if (
      error instanceof Error &&
      [
        'JsonWebTokenError',
        'TokenExpiredError',
        'NotBeforeError',
      ].includes(error.name)
    ) {
      res.status(401).json({
        success: false,
        message: 'The bearer token is invalid or expired.',
      });
      return;
    }

    next(error);
  }
};

export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.userRole !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Administrator access is required.'
    });
    return;
  }

  next();
};

export default authMiddleware;
