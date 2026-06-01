import { Request, Response, NextFunction } from 'express';
import { routeService } from '../../application/services/RouteService';

export class RouteController {
  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const route = await routeService.create(
        req.user!.userId,
        req.body.name,
        req.body.waypoints,
        req.body.isActive
      );
      res.status(201).json({
        success: true,
        data: { ...route, waypoints: JSON.parse(route.waypoints) },
      });
    } catch (e) {
      next(e);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const routes = await routeService.list(req.user!.userId);
      res.json({
        success: true,
        data: routes.map((r) => ({ ...r, waypoints: JSON.parse(r.waypoints) })),
      });
    } catch (e) {
      next(e);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const route = await routeService.get(req.user!.userId, String(req.params.id));
      res.json({ success: true, data: route });
    } catch (e) {
      next(e);
    }
  };

  checkDeviation = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await routeService.checkDeviation(
        req.user!.userId,
        req.body.routeId,
        req.body.latitude,
        req.body.longitude
      );
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  };

  deactivate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const route = await routeService.deactivate(req.user!.userId, String(req.params.id));
      res.json({ success: true, data: route });
    } catch (e) {
      next(e);
    }
  };
}
