import { Router, type Router as ExpressRouter } from "express";
import { authRateLimiter } from "../../bootstrap/rate-limit.js";
import { authenticate } from "./auth.middleware.js";
import { authController } from "./auth.controller.js";

const authRouter: ExpressRouter = Router();

authRouter.post("/register", authRateLimiter, authController.register);
authRouter.post("/login", authRateLimiter, authController.login);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authController.logout);
authRouter.post("/logout-all", authenticate, authController.logoutAll);
authRouter.get("/me", authenticate, authController.me);
authRouter.get("/google", authController.googleRedirect);
authRouter.get("/google/callback", authController.googleCallback);

export { authRouter };
