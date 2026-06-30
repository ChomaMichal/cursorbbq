import type { Request, Response, NextFunction } from "express";
import { checkinsService } from "./service.js";

export const checkinsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { keyResultId } = req.query as { keyResultId: string };
      res.json(await checkinsService.listByKeyResult(keyResultId));
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const checkIn = await checkinsService.create(req.user!.id, req.body);
      res.status(201).json(checkIn);
    } catch (error) {
      next(error);
    }
  },
};
