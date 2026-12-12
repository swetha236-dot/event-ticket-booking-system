import { Router } from 'express';
import authMiddleware, { requireAdmin } from '../middleware/auth.middleware.js';

const eventRouter = Router();

eventRouter.post('/', authMiddleware, requireAdmin, (_req, res) => {
  res.status(501).json({
    success: false,
    message: 'Not implemented.'
  });
});

export default eventRouter;
