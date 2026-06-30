import type { Request, Response, NextFunction } from "express";
import { keyResultsService } from "./service.js";

export const keyResultsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const keyResults = await keyResultsService.list(
        req.query.objectiveId as string,
        req.user!.id,
        req.user!.role,
      );
      res.json(keyResults);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const kr = await keyResultsService.getById(
        req.params.id as string,
        req.user!.id,
        req.user!.role,
      );
      res.json(kr);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const kr = await keyResultsService.create(
        req.body,
        req.user!.id,
        req.user!.role,
      );
      res.status(201).json(kr);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const kr = await keyResultsService.update(
        req.params.id as string,
        req.body,
        req.user!.id,
        req.user!.role,
      );
      res.json(kr);
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await keyResultsService.remove(
        req.params.id as string,
        req.user!.id,
        req.user!.role,
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
