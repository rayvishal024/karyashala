
import { Router, type Router as ExpressRouter } from "express";

import { getHealthController } from "./health.controller.js";

const healthRouter: ExpressRouter = Router();

healthRouter.get("/", getHealthController);

export { healthRouter };
