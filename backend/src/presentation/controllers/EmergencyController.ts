import { Request, Response, NextFunction } from 'express';
import { IncidentStatus, IncidentType } from '@prisma/client';
import { emergencyService } from '../../application/services/EmergencyService';

export class EmergencyController {
  triggerSos = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const incident = await emergencyService.triggerSos(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: incident });
    } catch (e) {
      next(e);
    }
  };

  reportTamper = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await emergencyService.reportTamper(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  };

  nearbyBroadcast = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await emergencyService.nearbyBroadcast(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  };

  listIncidents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query as unknown as {
        page: number;
        limit: number;
        status?: IncidentStatus;
        type?: IncidentType;
        userId?: string;
      };
      const result = await emergencyService.listIncidents(
        req.user!.userId,
        req.user!.role,
        {
          page: Number(query.page) || 1,
          limit: Number(query.limit) || 20,
          status: query.status,
          type: query.type,
          userId: query.userId,
        }
      );
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  };

  getIncident = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const incident = await emergencyService.getIncident(
        String(req.params.id),
        req.user!.userId,
        req.user!.role
      );
      res.json({ success: true, data: incident });
    } catch (e) {
      next(e);
    }
  };

  updateIncident = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const incident = await emergencyService.updateIncidentStatus(
        String(req.params.id),
        req.user!.userId,
        req.user!.role,
        req.body.status
      );
      res.json({ success: true, data: incident });
    } catch (e) {
      next(e);
    }
  };
}
