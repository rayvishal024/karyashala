"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { docApi } from "@/features/workspace-docs/api/doc.api";
import type { WorkspaceDoc } from "@/features/workspace-docs/types/doc.types";
import { taskApi } from "@/features/workspace-tasks";
import type { TaskItem } from "@/features/workspace-tasks";
import { workspaceApi } from "@/features/workspace";
import type { WorkspaceMemberItem } from "@/features/workspace";
import { ApiClientError } from "@/lib/api-client";

interface WorkspaceOverviewData {
     documents: WorkspaceDoc[];
     tasks: TaskItem[];
     members: WorkspaceMemberItem[];
}

function getErrorMessage(error: unknown): string {
     return error instanceof ApiClientError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to load workspace overview.";
}

export function useWorkspaceOverview(workspaceId: string | undefined) {
     const [data, setData] = useState<WorkspaceOverviewData>({
          documents: [],
          tasks: [],
          members: [],
     });
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState<string | null>(null);
     const requestSequence = useRef(0);

     const load = useCallback(async () => {
          if (!workspaceId) return;
          const currentRequest = ++requestSequence.current;
          setLoading(true);
          setError(null);

          try {
               const [docsResponse, tasksResponse, membersResponse] =
                    await Promise.all([
                         docApi.listDocs(workspaceId),
                         taskApi.listTasks(workspaceId),
                         workspaceApi.listMembers(workspaceId),
                    ]);
               if (currentRequest === requestSequence.current) {
                    setData({
                         documents: docsResponse.documents,
                         tasks: tasksResponse.tasks,
                         members: membersResponse.members,
                    });
               }
          } catch (loadError) {
               if (currentRequest === requestSequence.current) {
                    setError(getErrorMessage(loadError));
               }
          } finally {
               if (currentRequest === requestSequence.current) {
                    setLoading(false);
               }
          }
     }, [workspaceId]);

     useEffect(() => {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- Load overview data when the active workspace changes.
          void load();
          return () => {
               requestSequence.current += 1;
          };
     }, [load]);

     return { ...data, loading, error, reload: load };
}
