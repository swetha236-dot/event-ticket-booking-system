import type { RequestHandler } from 'express';
import jwt, { JsonWebTokenError } from 'jsonwebtoken';

const authMiddleware: RequestHandler = (req, res, next) => {
  const authorization = req.header('authorization');
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length).trim()
    : '';

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'A bearer token is required.'
    });
    return;
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    next(new Error('JWT_SECRET must be set to a value of at least 32 bytes.'));
    return;
  }

  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });

    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      res.status(401).json({
        success: false,
        message: 'The bearer token is invalid.'
      });
      return;
    }

    res.locals.userId = payload.sub;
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
