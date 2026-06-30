import type { NextFunction, Request, Response } from "express";
import { commentsService } from "./service.js";

export const commentsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(
        await commentsService.listByObjective(req.query.objectiveId as string),
      );
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      res.status(201).json(
        await commentsService.create(req.user!.id, req.body),
      );
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await commentsService.remove(
        req.user!.id,
        req.user!.role,
        req.params.id as string,
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
