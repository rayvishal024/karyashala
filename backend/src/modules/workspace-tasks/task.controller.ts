import type { Request, Response } from "express";
import { AppError } from "../../shared/errors/index.js";
import { sendSuccess } from "../../shared/http/index.js";
import {
     listTasksQuerySchema,
     taskParamsSchema,
     workspaceTaskParamsSchema,
     createTaskSchema,
     updateTaskSchema,
} from "./task.validator.js";
import { taskService } from "./task.service.js";

export const taskController = {
     async list(req: Request, res: Response) {
          const { workspaceId } = taskParamsSchema.parse(req.params);
          const filters = listTasksQuerySchema.parse(req.query);
          const tasks = await taskService.list(workspaceId, filters);
          return sendSuccess(res, { tasks }, "Workspace tasks fetched successfully");
     },

     async create(req: Request, res: Response) {
          if (!req.user) {
               throw new AppError("Authentication required.", 401, "UNAUTHENTICATED");
          }
          const { workspaceId } = taskParamsSchema.parse(req.params);
          const input = createTaskSchema.parse(req.body);
          const task = await taskService.create(workspaceId, req.user.id, input);
          return sendSuccess(res, { task }, "Task created successfully", 201);
     },

     async get(req: Request, res: Response) {
          const { workspaceId, taskId } = workspaceTaskParamsSchema.parse(req.params);
          const task = await taskService.get(workspaceId, taskId);
          return sendSuccess(res, { task }, "Task fetched successfully");
     },

     async update(req: Request, res: Response) {
          if (!req.user) {
               throw new AppError("Authentication required.", 401, "UNAUTHENTICATED");
          }
          const { workspaceId, taskId } = workspaceTaskParamsSchema.parse(req.params);
          const input = updateTaskSchema.parse(req.body);
          const task = await taskService.update(
               workspaceId,
               taskId,
               req.user.id,
               input,
          );
          return sendSuccess(res, { task }, "Task updated successfully");
     },

     async remove(req: Request, res: Response) {
          if (!req.user) {
               throw new AppError("Authentication required.", 401, "UNAUTHENTICATED");
          }
          const { workspaceId, taskId } = workspaceTaskParamsSchema.parse(req.params);
          const result = await taskService.remove(workspaceId, taskId, req.user.id);
          return sendSuccess(res, result, "Task deleted successfully");
     },
};
