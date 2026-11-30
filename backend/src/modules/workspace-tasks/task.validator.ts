import { z } from "zod";

const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]);
const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
const dueDateSchema = z
     .string()
     .datetime({ offset: true })
     .transform((value) => new Date(value))
     .nullable();
const optionalDueDateSchema = dueDateSchema.optional();
const optionalIdSchema = z.string().trim().min(1).nullable().optional();

export const taskParamsSchema = z.object({
     workspaceId: z.string().trim().min(1, "Workspace ID is required"),
});

export const workspaceTaskParamsSchema = taskParamsSchema.extend({
     taskId: z.string().trim().min(1, "Task ID is required"),
});

export const listTasksQuerySchema = z.object({
     status: taskStatusSchema.optional(),
     priority: taskPrioritySchema.optional(),
     assigneeId: z.string().trim().min(1).optional(),
     linkedDocId: z.string().trim().min(1).optional(),
     search: z.string().trim().max(200).optional(),
});

export const createTaskSchema = z.object({
     title: z.string().trim().min(1, "Task title is required").max(200),
     description: z.string().trim().max(10_000).optional(),
     status: taskStatusSchema.optional(),
     priority: taskPrioritySchema.optional(),
     assigneeId: optionalIdSchema,
     dueDate: optionalDueDateSchema,
     linkedDocId: optionalIdSchema,
     linkedBlockId: z.string().trim().min(1).max(200).nullable().optional(),
});

export const updateTaskSchema = z
     .object({
          title: z.string().trim().min(1, "Task title is required").max(200).optional(),
          description: z.string().trim().max(10_000).optional(),
          status: taskStatusSchema.optional(),
          priority: taskPrioritySchema.optional(),
          position: z.number().int().min(0).max(2_147_483_647).optional(),
          assigneeId: optionalIdSchema,
          dueDate: optionalDueDateSchema,
     })
     .refine(
          (input) => Object.values(input).some((value) => value !== undefined),
          "At least one task field must be provided",
     );

export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
