import { Request, Response, NextFunction } from 'express';
import { locationService } from '../../application/services/LocationService';

export class LocationController {
  record = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const track = await locationService.recordLocation(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: track });
    } catch (e) {
      next(e);
    }
  };

  history = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.params.userId ? String(req.params.userId) : req.user!.userId;
      const limit = Number(req.query.limit) || 50;
      const tracks = await locationService.getHistory(
        userId,
        req.user!.userId,
        req.user!.role,
        limit
      );
      res.json({ success: true, data: tracks });
    } catch (e) {
      next(e);
    }
  };

  lastKnown = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.params.userId ? String(req.params.userId) : req.user!.userId;
      const location = await locationService.getLastKnown(
        userId,
        req.user!.userId,
        req.user!.role
      );
      res.json({ success: true, data: location });
    } catch (e) {
      next(e);
    }
  };
}
