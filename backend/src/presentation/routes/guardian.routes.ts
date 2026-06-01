import { Router } from 'express';
import { GuardianController } from '../controllers/GuardianController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { guardianSchema } from '../../application/validators/schemas';
import { Role } from '@prisma/client';

const controller = new GuardianController();
export const guardianRoutes = Router();

guardianRoutes.use(authenticate, authorize(Role.USER, Role.ADMIN));

guardianRoutes.get('/', controller.list);
guardianRoutes.post('/', validate(guardianSchema), controller.create);
guardianRoutes.patch('/:id', validate(guardianSchema.partial()), controller.update);
guardianRoutes.delete('/:id', controller.remove);
