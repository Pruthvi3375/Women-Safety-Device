import { Router } from 'express';
import { authRoutes } from './auth.routes';
import { guardianRoutes } from './guardian.routes';
import { emergencyRoutes } from './emergency.routes';
import { deviceRoutes } from './device.routes';
import { locationRoutes } from './location.routes';
import { routeRoutes } from './route.routes';
import { healthRoutes } from './health.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/guardians', guardianRoutes);
router.use('/emergency', emergencyRoutes);
router.use('/devices', deviceRoutes);
router.use('/locations', locationRoutes);
router.use('/routes', routeRoutes);

export { router as apiRoutes };
