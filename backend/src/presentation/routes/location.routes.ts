import { Router } from 'express';
import { LocationController } from '../controllers/LocationController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { locationSchema } from '../../application/validators/schemas';
import { Role } from '@prisma/client';

const controller = new LocationController();
export const locationRoutes = Router();

locationRoutes.use(authenticate);

locationRoutes.post('/', authorize(Role.USER), validate(locationSchema), controller.record);
locationRoutes.get('/me', authorize(Role.USER), controller.lastKnown);
locationRoutes.get('/me/history', authorize(Role.USER), controller.history);
locationRoutes.get(
  '/users/:userId',
  authorize(Role.USER, Role.ADMIN, Role.PROTECTION_TEAM),
  controller.lastKnown
);
locationRoutes.get(
  '/users/:userId/history',
  authorize(Role.USER, Role.ADMIN, Role.PROTECTION_TEAM),
  controller.history
);
