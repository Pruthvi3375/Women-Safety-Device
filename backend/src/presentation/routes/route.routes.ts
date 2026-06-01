import { Router } from 'express';
import { RouteController } from '../controllers/RouteController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { routeSchema, routeCheckSchema } from '../../application/validators/schemas';
import { Role } from '@prisma/client';

const controller = new RouteController();
export const routeRoutes = Router();

routeRoutes.use(authenticate, authorize(Role.USER, Role.ADMIN));

routeRoutes.get('/', controller.list);
routeRoutes.post('/', validate(routeSchema), controller.create);
routeRoutes.get('/:id', controller.get);
routeRoutes.post('/check-deviation', validate(routeCheckSchema), controller.checkDeviation);
routeRoutes.post('/:id/deactivate', controller.deactivate);
