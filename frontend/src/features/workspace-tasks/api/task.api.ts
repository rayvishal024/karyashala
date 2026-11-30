import { apiFetch } from "@/lib/api-client";
import type {
     CreateTaskPayload,
     ListTasksParams,
     TaskItem,
     UpdateTaskPayload,
} from "../types/task.types";

function tasksPath(workspaceId: string): string {
     return `/workspaces/${encodeURIComponent(workspaceId)}/tasks`;
}

export const taskApi = {
     listTasks(
          workspaceId: string,
          params: ListTasksParams = {},
     ): Promise<{ tasks: TaskItem[] }> {
          const query = new URLSearchParams();
          if (params.status) query.set("status", params.status);
          if (params.priority) query.set("priority", params.priority);
          if (params.assigneeId) query.set("assigneeId", params.assigneeId);
          if (params.linkedDocId) query.set("linkedDocId", params.linkedDocId);
          if (params.search?.trim()) query.set("search", params.search.trim());
          const suffix = query.size ? `?${query.toString()}` : "";
          return apiFetch<{ tasks: TaskItem[] }>(`${tasksPath(workspaceId)}${suffix}`);
     },

     createTask(
          workspaceId: string,
          payload: CreateTaskPayload,
     ): Promise<{ task: TaskItem }> {
          return apiFetch<{ task: TaskItem }>(tasksPath(workspaceId), {
               method: "POST",
               body: JSON.stringify(payload),
          });
     },

     updateTask(
          workspaceId: string,
          taskId: string,
          payload: UpdateTaskPayload,
     ): Promise<{ task: TaskItem }> {
          return apiFetch<{ task: TaskItem }>(
               `${tasksPath(workspaceId)}/${encodeURIComponent(taskId)}`,
               {
                    method: "PATCH",
                    body: JSON.stringify(payload),
               },
          );
     },

     deleteTask(workspaceId: string, taskId: string): Promise<{ id: string }> {
          return apiFetch<{ id: string }>(
               `${tasksPath(workspaceId)}/${encodeURIComponent(taskId)}`,
               { method: "DELETE" },
          );
     },
};
