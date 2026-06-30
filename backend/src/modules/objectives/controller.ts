import type { Request, Response, NextFunction } from "express";
import { objectivesService } from "./service.js";

export const objectivesController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const objectives = await objectivesService.list(
        req.user!.id,
        req.user!.role,
      );
      res.json(objectives);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const objective = await objectivesService.getById(
        req.params.id as string,
        req.user!.id,
        req.user!.role,
      );
      res.json(objective);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const objective = await objectivesService.create(req.body, req.user!.id);
      res.status(201).json(objective);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const objective = await objectivesService.update(
        req.params.id as string,
        req.body,
        req.user!.id,
      );
      res.json(objective);
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await objectivesService.remove(req.params.id as string, req.user!.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
