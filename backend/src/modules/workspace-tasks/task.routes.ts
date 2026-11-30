import { Router, type RequestHandler, type Router as ExpressRouter } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { AppError } from "../../shared/errors/index.js";
import { requireWorkspaceMember } from "../workspace/workspace.middleware.js";
import { taskController } from "./task.controller.js";

const requireTaskEditor: RequestHandler = (req, _res, next) => {
     const role = req.workspaceMembership?.role;
     if (role !== "OWNER" && role !== "EDITOR") {
          return next(
               new AppError(
                    "Only workspace owners and editors can modify tasks.",
                    403,
                    "TASK_EDIT_FORBIDDEN",
               ),
          );
     }
     return next();
};

const workspaceTasksRouter: ExpressRouter = Router();

workspaceTasksRouter.get(
     "/:workspaceId/tasks",
     authenticate,
     requireWorkspaceMember,
     taskController.list,
);
workspaceTasksRouter.post(
     "/:workspaceId/tasks",
     authenticate,
     requireWorkspaceMember,
     requireTaskEditor,
     taskController.create,
);
workspaceTasksRouter.get(
     "/:workspaceId/tasks/:taskId",
     authenticate,
     requireWorkspaceMember,
     taskController.get,
);
workspaceTasksRouter.patch(
     "/:workspaceId/tasks/:taskId",
     authenticate,
     requireWorkspaceMember,
     requireTaskEditor,
     taskController.update,
);
workspaceTasksRouter.delete(
     "/:workspaceId/tasks/:taskId",
     authenticate,
     requireWorkspaceMember,
     requireTaskEditor,
     taskController.remove,
);

export { workspaceTasksRouter };
