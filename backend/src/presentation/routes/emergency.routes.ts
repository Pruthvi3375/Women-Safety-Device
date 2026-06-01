import { Router } from 'express';
import { EmergencyController } from '../controllers/EmergencyController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { sosRateLimiter } from '../middleware/rateLimiter';
import {
  sosSchema,
  tamperSchema,
  nearbyBroadcastSchema,
  incidentUpdateSchema,
  incidentListQuerySchema,
} from '../../application/validators/schemas';
import { Role } from '@prisma/client';

const controller = new EmergencyController();
export const emergencyRoutes = Router();

emergencyRoutes.use(authenticate);

emergencyRoutes.post('/sos', authorize(Role.USER), sosRateLimiter, validate(sosSchema), controller.triggerSos);
emergencyRoutes.post('/tamper', authorize(Role.USER), validate(tamperSchema), controller.reportTamper);
emergencyRoutes.post(
  '/nearby-broadcast',
  authorize(Role.USER),
  validate(nearbyBroadcastSchema),
  controller.nearbyBroadcast
);

emergencyRoutes.get(
  '/incidents',
  validate(incidentListQuerySchema, 'query'),
  controller.listIncidents
);
emergencyRoutes.get('/incidents/:id', controller.getIncident);
emergencyRoutes.patch(
  '/incidents/:id',
  validate(incidentUpdateSchema),
  controller.updateIncident
);
