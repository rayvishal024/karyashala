import type { WorkspaceRole } from "@/features/workspace/types/workspace.types";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface TaskAssignee {
     id: string;
     name: string;
     email: string;
}

export interface TaskItem {
     id: string;
     workspaceId: string;
     title: string;
     description: string;
     status: TaskStatus;
     priority: TaskPriority;
     position: number;
     assigneeId: string | null;
     assignee: TaskAssignee | null;
     dueDate: string | null;
     linkedDocId: string | null;
     linkedBlockId: string | null;
     linkedDoc: { id: string; title: string } | null;
     linkedDocTitle: string | null;
     createdById: string;
     createdBy: TaskAssignee;
     updatedById: string;
     createdAt: string;
     updatedAt: string;
}

export interface ListTasksParams {
     status?: TaskStatus;
     priority?: TaskPriority;
     assigneeId?: string;
     linkedDocId?: string;
     search?: string;
}

export interface CreateTaskPayload {
     title: string;
     description?: string;
     status?: TaskStatus;
     priority?: TaskPriority;
     assigneeId?: string | null;
     dueDate?: string | null;
     linkedDocId?: string | null;
     linkedBlockId?: string | null;
}

export interface UpdateTaskPayload {
     title?: string;
     description?: string;
     status?: TaskStatus;
     priority?: TaskPriority;
     position?: number;
     assigneeId?: string | null;
     dueDate?: string | null;
}

export type TaskWorkspaceRole = WorkspaceRole;
