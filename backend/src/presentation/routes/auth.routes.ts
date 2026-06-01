import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  fcmTokenSchema,
} from '../../application/validators/schemas';

const controller = new AuthController();
export const authRoutes = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 */
authRoutes.post('/register', authRateLimiter, validate(registerSchema), controller.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login
 */
authRoutes.post('/login', authRateLimiter, validate(loginSchema), controller.login);

authRoutes.post('/refresh', validate(refreshTokenSchema), controller.refresh);
authRoutes.post('/logout', validate(refreshTokenSchema), controller.logout);

authRoutes.get('/profile', authenticate, controller.profile);
authRoutes.patch('/fcm-token', authenticate, validate(fcmTokenSchema), controller.updateFcmToken);
