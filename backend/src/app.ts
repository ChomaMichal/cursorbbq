import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { API_PREFIX } from "./config/constants.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./modules/auth/index.js";
import { usersRouter } from "./modules/users/index.js";
import { teamsRouter } from "./modules/teams/index.js";
import { cyclesRouter } from "./modules/cycles/index.js";
import { objectivesRouter } from "./modules/objectives/index.js";
import { keyResultsRouter } from "./modules/keyResults/index.js";
import { checkinsRouter } from "./modules/checkins/index.js";
import { commentsRouter } from "./modules/comments/index.js";
import { permissionsRouter } from "./modules/permissions/index.js";
import { healthRouter } from "./modules/health/health.routes.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const api = express.Router();
  api.use("/health", healthRouter);
  api.use("/auth", authRouter);
  api.use("/users", usersRouter);
  api.use("/teams", teamsRouter);
  api.use("/cycles", cyclesRouter);
  api.use("/objectives", objectivesRouter);
  api.use("/key-results", keyResultsRouter);
  api.use("/check-ins", checkinsRouter);
  api.use("/comments", commentsRouter);
  api.use("/permissions", permissionsRouter);

  app.use(API_PREFIX, api);
  app.use(errorHandler);

  return app;
}
