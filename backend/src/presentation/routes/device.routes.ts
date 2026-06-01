import { Router } from 'express';
import { DeviceController } from '../controllers/DeviceController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { devicePairSchema, deviceUpdateSchema } from '../../application/validators/schemas';
import { Role } from '@prisma/client';

const controller = new DeviceController();
export const deviceRoutes = Router();

deviceRoutes.use(authenticate, authorize(Role.USER, Role.ADMIN));

deviceRoutes.get('/', controller.list);
deviceRoutes.post('/pair', validate(devicePairSchema), controller.pair);
deviceRoutes.patch('/:id', validate(deviceUpdateSchema), controller.update);
deviceRoutes.post('/:id/unpair', controller.unpair);
deviceRoutes.post('/:id/heartbeat', controller.heartbeat);
