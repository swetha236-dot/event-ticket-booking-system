import type { RequestHandler } from 'express';
import jwt, { JsonWebTokenError } from 'jsonwebtoken';
import { getJwtSecret } from '../services/auth.service.js';

const extractBearerToken = (authorizationHeader: string | undefined): string => {
  const match = authorizationHeader?.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() ?? '';
};

const authMiddleware: RequestHandler = (req, res, next) => {
  const token = extractBearerToken(req.header('authorization'));

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'A bearer token is required.'
    });
    return;
  }

  let secret: string;

  try {
    secret = getJwtSecret();
  } catch (error) {
    next(error);
    return;
  }

  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });

    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      !payload.sub.trim()
    ) {
      res.status(401).json({
        success: false,
        message: 'The bearer token is invalid.'
      });
      return;
    }

    res.locals.userId = payload.sub.trim();
    if (typeof payload.role === 'string') {
      res.locals.userRole = payload.role;
    }
    next();
  } catch (error) {
    if (error instanceof JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: 'The bearer token is invalid or expired.'
      });
      return;
    }

    next(error);
  }
};

export default authMiddleware;
