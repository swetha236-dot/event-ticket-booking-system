import { Router } from 'express';
import {
  currentUser,
  login,
  register
} from '../controllers/auth.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import {
  validateLogin,
  validateRegister
} from '../validators/auth.validator.js';

const authRouter = Router();

authRouter.post('/register', validateRegister, register);
authRouter.post('/login', validateLogin, login);
authRouter.get('/me', authMiddleware, currentUser);

export default authRouter;
