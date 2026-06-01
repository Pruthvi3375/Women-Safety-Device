import { Request, Response, NextFunction } from 'express';
import { DeviceService } from '../../application/services/DeviceService';

const deviceService = new DeviceService();

export class DeviceController {
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const devices = await deviceService.list(req.user!.userId);
      res.json({ success: true, data: devices });
    } catch (e) {
      next(e);
    }
  };

  pair = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const device = await deviceService.pair(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: device });
    } catch (e) {
      next(e);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const device = await deviceService.update(req.user!.userId, String(req.params.id), req.body);
      res.json({ success: true, data: device });
    } catch (e) {
      next(e);
    }
  };

  unpair = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const device = await deviceService.unpair(req.user!.userId, String(req.params.id));
      res.json({ success: true, data: device });
    } catch (e) {
      next(e);
    }
  };

  heartbeat = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const device = await deviceService.heartbeat(
        req.user!.userId,
        String(req.params.id),
        req.body.batteryLevel
      );
      res.json({ success: true, data: device });
    } catch (e) {
      next(e);
    }
  };
}
