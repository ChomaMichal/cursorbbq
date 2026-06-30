import type { Request, Response, NextFunction } from "express";
import { teamsService } from "./service.js";

export const teamsController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await teamsService.list());
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await teamsService.getById(req.params.id as string));
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      res.status(201).json(await teamsService.create(req.body));
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await teamsService.update(req.params.id as string, req.body));
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await teamsService.remove(req.params.id as string);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
