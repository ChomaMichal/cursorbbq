import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { authController } from "./controller.js";
import { loginSchema, registerSchema } from "./schemas.js";

export const authRouter = Router();

authRouter.post("/login", validateBody(loginSchema), authController.login);
authRouter.post("/register", validateBody(registerSchema), authController.register);
authRouter.get("/me", authenticate, authController.me);
