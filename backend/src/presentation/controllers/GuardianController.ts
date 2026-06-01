import { Request, Response, NextFunction } from 'express';
import { GuardianService } from '../../application/services/GuardianService';

const guardianService = new GuardianService();

export class GuardianController {
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const guardians = await guardianService.list(req.user!.userId);
      res.json({ success: true, data: guardians });
    } catch (e) {
      next(e);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const guardian = await guardianService.create(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: guardian });
    } catch (e) {
      next(e);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const guardian = await guardianService.update(
        req.user!.userId,
        String(req.params.id),
        req.body
      );
      res.json({ success: true, data: guardian });
    } catch (e) {
      next(e);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await guardianService.remove(req.user!.userId, String(req.params.id));
      res.json({ success: true, message: 'Guardian removed' });
    } catch (e) {
      next(e);
    }
  };
}
