import { API_BASE_URL, ApiClientError } from "@/lib/api-client";
import { taskApi } from "../api/task.api";
import type { TaskItem } from "../types/task.types";

export type TaskBoardConnectionStatus =
     | "connecting"
     | "live"
     | "reconnecting"
     | "offline";

export type TaskBoardEvent =
     | {
            type: "task:created" | "task:updated";
            workspaceId: string;
            taskId: string;
            actorId: string;
            origin: string;
            task: TaskItem;
       }
     | {
            type: "task:deleted";
            workspaceId: string;
            taskId: string;
            actorId: string;
            origin: string;
            id: string;
       };

interface TaskBoardRoomOptions {
     workspaceId: string;
     onStatusChange: (status: TaskBoardConnectionStatus) => void;
     onEvent: (event: TaskBoardEvent) => void;
     onError: (message: string) => void;
}

type TaskBoardMessage = TaskBoardEvent | { type: "board:ready"; workspaceId: string };

const INITIAL_RECONNECT_DELAY_MS = 500;
const MAX_RECONNECT_DELAY_MS = 15_000;

function getWebSocketUrl(workspaceId: string): string {
     const apiUrl = new URL(API_BASE_URL);
     const protocol = apiUrl.protocol === "https:" ? "wss:" : "ws:";
     return `${protocol}//${apiUrl.host}/ws/${encodeURIComponent(workspaceId)}/tasks`;
}

function parseEvent(data: unknown, workspaceId: string): TaskBoardMessage | null {
     if (typeof data !== "string") {
          console.warn("[task-board] Ignoring non-text board message.");
          return null;
     }

     let value: unknown;
     try {
          value = JSON.parse(data);
     } catch (error) {
          console.warn("[task-board] Ignoring malformed board message.", error);
          return null;
     }
     if (!value || typeof value !== "object") return null;

     const message = value as Record<string, unknown>;
     if (message.type === "board:ready" && message.workspaceId === workspaceId) {
          return { type: "board:ready", workspaceId };
     }
     if (
          message.workspaceId !== workspaceId ||
          typeof message.taskId !== "string" ||
          typeof message.actorId !== "string" ||
          typeof message.origin !== "string"
     ) {
          console.warn("[task-board] Ignoring board event with invalid workspace metadata.");
          return null;
     }
     if (message.type === "task:deleted" && message.id === message.taskId) {
          return message as TaskBoardEvent;
     }
     if (
          (message.type === "task:created" || message.type === "task:updated") &&
          message.task &&
          typeof message.task === "object" &&
          (message.task as Record<string, unknown>).id === message.taskId
     ) {
          return message as TaskBoardEvent;
     }
     console.warn("[task-board] Ignoring unsupported or invalid board event.");
     return null;
}

export function createTaskBoardRoom({
     workspaceId,
     onStatusChange,
     onEvent,
     onError,
}: TaskBoardRoomOptions): { destroy: () => void } {
     let socket: WebSocket | undefined;
     let retryTimer: ReturnType<typeof setTimeout> | undefined;
     let destroyed = false;
     let stopped = false;
     let hasConnected = false;
     let reconnectAttempts = 0;

     const setStatus = (status: TaskBoardConnectionStatus) => {
          if (!destroyed) onStatusChange(status);
     };

     const scheduleReconnect = () => {
          if (destroyed || stopped || retryTimer) return;
          const delay = Math.min(
               INITIAL_RECONNECT_DELAY_MS * 2 ** reconnectAttempts,
               MAX_RECONNECT_DELAY_MS,
          );
          reconnectAttempts += 1;
          setStatus("reconnecting");
          retryTimer = setTimeout(() => {
               retryTimer = undefined;
               void connect();
          }, delay);
     };

     const connect = async () => {
          if (destroyed || stopped) return;
          setStatus(hasConnected ? "reconnecting" : "connecting");

          try {
               await taskApi.listTasks(workspaceId);
          } catch (error) {
               if (
                    error instanceof ApiClientError &&
                    (error.statusCode === 401 || error.statusCode === 403)
               ) {
                    stopped = true;
                    setStatus("offline");
                    onError(error.message);
                    return;
               }
               onError(
                    error instanceof Error
                         ? error.message
                         : "Unable to verify task board access.",
               );
               scheduleReconnect();
               return;
          }
          if (destroyed || stopped) return;

          try {
               const nextSocket = new WebSocket(getWebSocketUrl(workspaceId));
               socket = nextSocket;
               let accepted = false;

               nextSocket.onmessage = (message) => {
                    const event = parseEvent(message.data, workspaceId);
                    if (!event) return;
                    accepted = true;
                    hasConnected = true;
                    reconnectAttempts = 0;
                    setStatus("live");
                    if (event.type === "board:ready") return;
                    onEvent(event);
               };
               nextSocket.onerror = () => {
                    if (!destroyed) setStatus(hasConnected ? "reconnecting" : "offline");
               };
               nextSocket.onclose = (event) => {
                    if (socket === nextSocket) socket = undefined;
                    if (destroyed || stopped) return;
                    if (event.code === 1008) {
                         stopped = true;
                         setStatus("offline");
                         onError("Task board connection was rejected.");
                         return;
                    }
                    if (!accepted && !hasConnected) {
                         setStatus("offline");
                    }
                    scheduleReconnect();
               };
          } catch (error) {
               onError(
                    error instanceof Error
                         ? error.message
                         : "Unable to open the task board connection.",
               );
               scheduleReconnect();
          }
     };

     void connect();

     return {
          destroy: () => {
               destroyed = true;
               if (retryTimer) clearTimeout(retryTimer);
               retryTimer = undefined;
               socket?.close(1000, "Task board view closed.");
               socket = undefined;
          },
     };
}
