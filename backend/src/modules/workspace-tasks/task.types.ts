import type { Prisma } from "../../generated/prisma/client.js";

export type WorkspaceTask = Prisma.TaskGetPayload<{
     include: {
          assignee: { select: { id: true; name: true; email: true } };
          createdBy: { select: { id: true; name: true; email: true } };
          linkedDoc: { select: { id: true; title: true } };
     };
}>;

export type TaskListFilters = {
     status?: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
     priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
     assigneeId?: string;
     search?: string;
};
