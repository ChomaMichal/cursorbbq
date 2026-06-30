import type { Request, Response, NextFunction } from "express";
import { usersService } from "./service.js";

export const usersController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const users = await usersService.list();
      res.json(users);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.getById(req.params.id as string);
      res.json(user);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.create(req.body);
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.update(req.params.id as string, req.body);
      res.json(user);
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await usersService.remove(req.params.id as string);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
