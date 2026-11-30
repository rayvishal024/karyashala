import { prisma } from "../../config/prisma.js";
import { AppError } from "../../shared/errors/index.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type {
     CreateTaskInput,
     ListTasksQuery,
     UpdateTaskInput,
} from "./task.validator.js";
import { publishWorkspaceTaskEvent } from "../doc-collab/doc-collab.server.js";

const taskInclude = {
     assignee: { select: { id: true, name: true, email: true } },
     createdBy: { select: { id: true, name: true, email: true } },
     linkedDoc: { select: { id: true, title: true, workspaceId: true } },
} as const;

function includeLinkedDocTitle<
     T extends {
          workspaceId: string;
          linkedDoc: { id: string; title: string; workspaceId: string } | null;
     },
>(
     task: T,
) {
     const linkedDoc =
          task.linkedDoc?.workspaceId === task.workspaceId
               ? { id: task.linkedDoc.id, title: task.linkedDoc.title }
               : null;
     return { ...task, linkedDoc, linkedDocTitle: linkedDoc?.title ?? null };
}

async function ensureAssigneeIsMember(
     client: Prisma.TransactionClient | typeof prisma,
     workspaceId: string,
     assigneeId: string | null | undefined,
): Promise<void> {
     if (!assigneeId) return;
     const membership = await client.workspaceMember.findUnique({
          where: { workspaceId_userId: { workspaceId, userId: assigneeId } },
          select: { userId: true },
     });
     if (!membership) {
          throw new AppError(
               "Assignee must be an active member of this workspace.",
               400,
               "TASK_ASSIGNEE_NOT_WORKSPACE_MEMBER",
          );
     }
}

async function ensureLinkedDocumentIsInWorkspace(
     client: Prisma.TransactionClient | typeof prisma,
     workspaceId: string,
     linkedDocId: string | null | undefined,
): Promise<void> {
     if (!linkedDocId) return;
     const document = await client.document.findFirst({
          where: { id: linkedDocId, workspaceId },
          select: { id: true },
     });
     if (!document) {
          throw new AppError(
               "Linked document must belong to this workspace.",
               400,
               "TASK_LINKED_DOC_NOT_IN_WORKSPACE",
          );
     }
}

function taskNotFound(): AppError {
     return new AppError("Task not found.", 404, "TASK_NOT_FOUND");
}

export const taskService = {
     async list(workspaceId: string, filters: ListTasksQuery) {
          const tasks = await prisma.task.findMany({
               where: {
                    workspaceId,
                    ...(filters.status ? { status: filters.status } : {}),
                    ...(filters.priority ? { priority: filters.priority } : {}),
                    ...(filters.assigneeId ? { assigneeId: filters.assigneeId } : {}),
                    ...(filters.linkedDocId
                         ? { linkedDocId: filters.linkedDocId }
                         : {}),
                    ...(filters.search
                         ? {
                                OR: [
                                     { title: { contains: filters.search, mode: "insensitive" } },
                                     { description: { contains: filters.search, mode: "insensitive" } },
                                ],
                           }
                         : {}),
               },
               include: taskInclude,
               orderBy: [{ position: "asc" }, { createdAt: "asc" }, { id: "asc" }],
          });
          return tasks.map(includeLinkedDocTitle);
     },

     async create(workspaceId: string, userId: string, input: CreateTaskInput) {
          const task = await prisma.$transaction(
               async (tx) => {
                    await ensureAssigneeIsMember(tx, workspaceId, input.assigneeId);
                    await ensureLinkedDocumentIsInWorkspace(
                         tx,
                         workspaceId,
                         input.linkedDocId,
                    );
                    const lastTask = await tx.task.findFirst({
                         where: { workspaceId, status: input.status ?? "TODO" },
                         orderBy: [{ position: "desc" }, { createdAt: "desc" }, { id: "desc" }],
                         select: { position: true },
                    });
                    return tx.task.create({
                         data: {
                              workspaceId,
                              title: input.title,
                              description: input.description ?? "",
                              status: input.status ?? "TODO",
                              priority: input.priority ?? "MEDIUM",
                              position: (lastTask?.position ?? -1) + 1,
                              assigneeId: input.assigneeId,
                              dueDate: input.dueDate,
                              linkedDocId: input.linkedDocId,
                              linkedBlockId: input.linkedBlockId,
                              createdById: userId,
                              updatedById: userId,
                         },
                         include: taskInclude,
                    });
               },
               { isolationLevel: "Serializable" },
          );
          const responseTask = includeLinkedDocTitle(task);
          await publishWorkspaceTaskEvent({
               type: "task:created",
               workspaceId,
               taskId: task.id,
               actorId: userId,
               task: responseTask,
          });
          return responseTask;
     },

     async get(workspaceId: string, taskId: string) {
          const task = await prisma.task.findFirst({
               where: { id: taskId, workspaceId },
               include: taskInclude,
          });
          if (!task) throw taskNotFound();
          return includeLinkedDocTitle(task);
     },

     async update(
          workspaceId: string,
          taskId: string,
          userId: string,
          input: UpdateTaskInput,
     ) {
          const task = await prisma.$transaction(
               async (tx) => {
                    await ensureAssigneeIsMember(tx, workspaceId, input.assigneeId);
                    const task = await tx.task.findFirst({
                         where: { id: taskId, workspaceId },
                    });
                    if (!task) throw taskNotFound();

                    const needsReorder =
                         input.status !== undefined || input.position !== undefined;
                    if (!needsReorder) {
                         return tx.task.update({
                              where: { id: task.id },
                              data: {
                                   ...input,
                                   updatedById: userId,
                              },
                              include: taskInclude,
                         });
                    }

                    const targetStatus = input.status ?? task.status;
                    const targetColumns =
                         targetStatus === task.status
                              ? [task.status]
                              : [task.status, targetStatus];
                    const columns = await Promise.all(
                         targetColumns.map((status) =>
                              tx.task.findMany({
                                   where: { workspaceId, status },
                                   orderBy: [
                                        { position: "asc" },
                                        { createdAt: "asc" },
                                        { id: "asc" },
                                   ],
                              }),
                         ),
                    );
                    const sourceTasks = columns[0]!.filter((item) => item.id !== task.id);
                    const targetTasks =
                         targetStatus === task.status
                              ? sourceTasks
                              : columns[1]!.filter((item) => item.id !== task.id);
                    const requestedPosition =
                         input.position ??
                         (targetStatus === task.status ? task.position : targetTasks.length);
                    const insertionIndex = Math.min(requestedPosition, targetTasks.length);
                    targetTasks.splice(insertionIndex, 0, task);

                    if (targetStatus !== task.status) {
                         for (let index = 0; index < sourceTasks.length; index += 1) {
                              const item = sourceTasks[index]!;
                              if (item.position !== index) {
                                   await tx.task.update({
                                        where: { id: item.id },
                                        data: { position: index },
                                   });
                              }
                         }
                    }

                    let updatedTask:
                         | Prisma.TaskGetPayload<{ include: typeof taskInclude }>
                         | undefined;
                    for (let index = 0; index < targetTasks.length; index += 1) {
                         const item = targetTasks[index]!;
                         const data =
                              item.id === task.id
                                   ? {
                                          ...input,
                                          status: targetStatus,
                                          position: index,
                                          updatedById: userId,
                                     }
                                   : { position: index };
                         const updated = await tx.task.update({
                              where: { id: item.id },
                              data,
                              include: taskInclude,
                         });
                         if (item.id === task.id) updatedTask = updated;
                    }
                    if (!updatedTask) throw taskNotFound();
                    return updatedTask;
               },
               { isolationLevel: "Serializable" },
          );
          const responseTask = includeLinkedDocTitle(task);
          await publishWorkspaceTaskEvent({
               type: "task:updated",
               workspaceId,
               taskId: task.id,
               actorId: userId,
               task: responseTask,
          });
          return responseTask;
     },

     async remove(
          workspaceId: string,
          taskId: string,
          userId: string,
     ): Promise<{ id: string }> {
          const result = await prisma.$transaction(
               async (tx) => {
                    const task = await tx.task.findFirst({
                         where: { id: taskId, workspaceId },
                         select: { id: true, status: true },
                    });
                    if (!task) throw taskNotFound();
                    await tx.task.delete({ where: { id: task.id } });
                    const remainingTasks = await tx.task.findMany({
                         where: { workspaceId, status: task.status },
                         orderBy: [{ position: "asc" }, { createdAt: "asc" }, { id: "asc" }],
                         select: { id: true, position: true },
                    });
                    for (let index = 0; index < remainingTasks.length; index += 1) {
                         const item = remainingTasks[index]!;
                         if (item.position !== index) {
                              await tx.task.update({
                                   where: { id: item.id },
                                   data: { position: index },
                              });
                         }
                    }
                    return { id: task.id };
               },
               { isolationLevel: "Serializable" },
          );
          await publishWorkspaceTaskEvent({
               type: "task:deleted",
               workspaceId,
               taskId: result.id,
               actorId: userId,
               id: result.id,
          });
          return result;
     },
};
