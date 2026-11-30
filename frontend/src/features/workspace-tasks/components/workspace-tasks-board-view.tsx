"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
     ArrowLeft,
     ArrowRight,
     CalendarDays,
     Check,
     ChevronDown,
     CircleAlert,
     FileText,
     GripVertical,
     Plus,
     Search,
     X,
} from "lucide-react";
import { workspaceApi } from "@/features/workspace/api/workspace.api";
import { useWorkspace } from "@/features/workspace";
import type { WorkspaceMemberItem } from "@/features/workspace/types/workspace.types";
import { ApiClientError } from "@/lib/api-client";
import {
     createTaskBoardRoom,
     type TaskBoardConnectionStatus,
     type TaskBoardEvent,
} from "../collab/task-board-room";
import { taskApi } from "../api/task.api";
import type {
     CreateTaskPayload,
     TaskItem,
     TaskPriority,
     TaskStatus,
     UpdateTaskPayload,
} from "../types/task.types";
import { TaskDetailDrawer } from "./task-detail-drawer";

const columns: Array<{ status: TaskStatus; label: string }> = [
     { status: "TODO", label: "To Do" },
     { status: "IN_PROGRESS", label: "In Progress" },
     { status: "IN_REVIEW", label: "In Review" },
     { status: "DONE", label: "Done" },
];

const priorities: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function getErrorMessage(error: unknown, fallback: string): string {
     return error instanceof ApiClientError
          ? error.message
          : error instanceof Error
            ? error.message
            : fallback;
}

function updateTaskIdInUrl(taskId: string | null): void {
     if (typeof window === "undefined") return;
     const url = new URL(window.location.href);
     if (taskId) url.searchParams.set("taskId", taskId);
     else url.searchParams.delete("taskId");
     window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`,
     );
}

function formatDueDate(value: string): string {
     const date = new Date(value);
     if (Number.isNaN(date.getTime())) return "Invalid date";
     return new Intl.DateTimeFormat(undefined, {
          month: "short",
          day: "numeric",
          year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
     }).format(date);
}

function isOverdue(value: string): boolean {
     const due = new Date(value);
     if (Number.isNaN(due.getTime())) return false;
     const today = new Date();
     today.setHours(0, 0, 0, 0);
     due.setHours(0, 0, 0, 0);
     return due < today;
}

function initials(name: string): string {
     return name
          .trim()
          .split(/\s+/u)
          .slice(0, 2)
          .map((part) => part[0] ?? "")
          .join("")
          .toUpperCase();
}

function normalizeColumnPositions(tasks: TaskItem[]): TaskItem[] {
     const positions = new Map<TaskStatus, number>();
     return [...tasks]
          .sort((a, b) => {
               const statusOrder =
                    columns.findIndex((column) => column.status === a.status) -
                    columns.findIndex((column) => column.status === b.status);
               return (
                    statusOrder ||
                    a.position - b.position ||
                    a.createdAt.localeCompare(b.createdAt) ||
                    a.id.localeCompare(b.id)
               );
          })
          .map((task) => {
               const position = positions.get(task.status) ?? 0;
               positions.set(task.status, position + 1);
               return { ...task, position };
          });
}

function FilterSelect({
     label,
     value,
     onChange,
     children,
}: {
     label: string;
     value: string;
     onChange: (value: string) => void;
     children: React.ReactNode;
}) {
     return (
          <label className="relative">
               <span className="sr-only">{label}</span>
               <select
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    aria-label={label}
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                         color: "var(--text-secondary)",
                    }}
                    className="h-9 min-w-28 cursor-pointer appearance-none rounded-md border py-0 pl-2.5 pr-7 text-[11px] outline-none focus:border-[var(--border-focus)]"
               >
                    {children}
               </select>
               <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2"
                    style={{ color: "var(--text-muted)" }}
               />
          </label>
     );
}

function TaskCreateDialog({
     open,
     members,
     onClose,
     onCreate,
}: {
     open: boolean;
     members: WorkspaceMemberItem[];
     onClose: () => void;
     onCreate: (payload: CreateTaskPayload) => Promise<void>;
}) {
     const [title, setTitle] = useState("");
     const [description, setDescription] = useState("");
     const [status, setStatus] = useState<TaskStatus>("TODO");
     const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
     const [assigneeId, setAssigneeId] = useState("");
     const [dueDate, setDueDate] = useState("");
     const [submitting, setSubmitting] = useState(false);
     const [error, setError] = useState<string | null>(null);

     useEffect(() => {
          if (!open) return;
          const handleKeyDown = (event: KeyboardEvent) => {
               if (event.key === "Escape" && !submitting) onClose();
          };
          window.addEventListener("keydown", handleKeyDown);
          return () => window.removeEventListener("keydown", handleKeyDown);
     }, [onClose, open, submitting]);

     if (!open) return null;

     const inputStyle = {
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-input)",
          color: "var(--text-primary)",
     };

     const submit = async (event: React.FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          setSubmitting(true);
          setError(null);
          try {
               await onCreate({
                    title,
                    description,
                    status,
                    priority,
                    assigneeId: assigneeId || null,
                    dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : null,
               });
               setTitle("");
               setDescription("");
               setStatus("TODO");
               setPriority("MEDIUM");
               setAssigneeId("");
               setDueDate("");
          } catch (createError) {
               setError(getErrorMessage(createError, "Unable to create task."));
          } finally {
               setSubmitting(false);
          }
     };

     return (
          <div
               className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
               onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !submitting) onClose();
               }}
          >
               <section
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="create-task-title"
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                    }}
                    className="w-full max-w-lg rounded-lg border"
               >
                    <div
                         style={{ borderColor: "var(--border-hairline)" }}
                         className="flex items-start justify-between border-b px-5 py-4"
                    >
                         <div>
                              <h2 id="create-task-title" className="text-sm font-semibold">
                                   New task
                              </h2>
                              <p style={{ color: "var(--text-muted)" }} className="mt-1 text-[11px]">
                                   Add a task to the workspace board.
                              </p>
                         </div>
                         <button
                              type="button"
                              onClick={onClose}
                              disabled={submitting}
                              aria-label="Close dialog"
                              style={{ color: "var(--text-muted)" }}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded hover:bg-[var(--bg-subtle)] disabled:opacity-50"
                         >
                              <X className="h-4 w-4" />
                         </button>
                    </div>
                    <form onSubmit={(event) => void submit(event)} className="space-y-3.5 p-5">
                         <label className="block">
                              <span className="mb-1.5 block text-[11px] font-medium">Title</span>
                              <input
                                   autoFocus
                                   required
                                   minLength={1}
                                   maxLength={200}
                                   value={title}
                                   onChange={(event) => setTitle(event.target.value)}
                                   placeholder="What needs to be done?"
                                   style={inputStyle}
                                   className="h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-[var(--border-focus)]"
                              />
                         </label>
                         <label className="block">
                              <span className="mb-1.5 block text-[11px] font-medium">Description</span>
                              <textarea
                                   value={description}
                                   onChange={(event) => setDescription(event.target.value)}
                                   rows={3}
                                   maxLength={10_000}
                                   placeholder="Add context (optional)"
                                   style={inputStyle}
                                   className="w-full resize-y rounded-md border px-2.5 py-2 text-xs outline-none focus:border-[var(--border-focus)]"
                              />
                         </label>
                         <div className="grid gap-3 sm:grid-cols-2">
                              <label className="block">
                                   <span className="mb-1.5 block text-[11px] font-medium">Status</span>
                                   <select
                                        value={status}
                                        onChange={(event) => setStatus(event.target.value as TaskStatus)}
                                        style={inputStyle}
                                        className="h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-[var(--border-focus)]"
                                   >
                                        {columns.map((column) => (
                                             <option key={column.status} value={column.status}>
                                                  {column.label}
                                             </option>
                                        ))}
                                   </select>
                              </label>
                              <label className="block">
                                   <span className="mb-1.5 block text-[11px] font-medium">Priority</span>
                                   <select
                                        value={priority}
                                        onChange={(event) => setPriority(event.target.value as TaskPriority)}
                                        style={inputStyle}
                                        className="h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-[var(--border-focus)]"
                                   >
                                        {priorities.map((item) => (
                                             <option key={item} value={item}>
                                                  {item[0]}{item.slice(1).toLowerCase()}
                                             </option>
                                        ))}
                                   </select>
                              </label>
                              <label className="block">
                                   <span className="mb-1.5 block text-[11px] font-medium">Assignee</span>
                                   <select
                                        value={assigneeId}
                                        onChange={(event) => setAssigneeId(event.target.value)}
                                        style={inputStyle}
                                        className="h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-[var(--border-focus)]"
                                   >
                                        <option value="">Unassigned</option>
                                        {members.map((member) => (
                                             <option key={member.userId} value={member.userId}>
                                                  {member.user.name}
                                             </option>
                                        ))}
                                   </select>
                              </label>
                              <label className="block">
                                   <span className="mb-1.5 block text-[11px] font-medium">Due date</span>
                                   <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(event) => setDueDate(event.target.value)}
                                        style={inputStyle}
                                        className="h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-[var(--border-focus)]"
                                   />
                              </label>
                         </div>
                         {error && (
                              <p role="alert" style={{ color: "var(--danger-text)" }} className="text-[11px]">
                                   {error}
                              </p>
                         )}
                         <div className="flex justify-end gap-2 pt-1">
                              <button
                                   type="button"
                                   onClick={onClose}
                                   disabled={submitting}
                                   style={{
                                        borderColor: "var(--border-hairline)",
                                        color: "var(--text-secondary)",
                                   }}
                                   className="h-8 cursor-pointer rounded-md border px-3 text-[11px] disabled:opacity-50"
                              >
                                   Cancel
                              </button>
                              <button
                                   type="submit"
                                   disabled={submitting || !title.trim()}
                                   style={{
                                        backgroundColor: "var(--cta-bg)",
                                        color: "var(--cta-fg)",
                                   }}
                                   className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[11px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                   {submitting ? "Creating..." : "Create task"}
                              </button>
                         </div>
                    </form>
               </section>
          </div>
     );
}

function TaskCard({
     task,
     workspaceSlug,
     editable,
     busy,
     highlighted,
     onOpen,
     onMove,
     onDragStart,
     onDragEnd,
     onDrop,
}: {
     task: TaskItem;
     workspaceSlug: string;
     editable: boolean;
     busy: boolean;
     highlighted: boolean;
     onOpen: () => void;
     onMove: (status: TaskStatus, position: number) => void;
     onDragStart: (taskId: string) => void;
     onDragEnd: () => void;
     onDrop: (taskId: string) => void;
}) {
     const suppressClickUntilRef = useRef(0);
     const columnIndex = columns.findIndex((column) => column.status === task.status);
     const previousColumn = columns[columnIndex - 1];
     const nextColumn = columns[columnIndex + 1];

     return (
          <article
               draggable={editable && !busy}
               tabIndex={0}
               onClick={(event) => {
                    if (
                         event.target instanceof Element &&
                         event.target.closest("button, a")
                    ) {
                         return;
                    }
                    if (Date.now() >= suppressClickUntilRef.current) onOpen();
               }}
               onKeyDown={(event) => {
                    if (
                         (event.key === "Enter" || event.key === " ") &&
                         event.target === event.currentTarget
                    ) {
                         event.preventDefault();
                         onOpen();
                    }
               }}
               onDragStart={() => {
                    suppressClickUntilRef.current = Date.now() + 500;
                    onDragStart(task.id);
               }}
               onDragEnd={() => {
                    onDragEnd();
                    suppressClickUntilRef.current = Date.now() + 500;
               }}
               onDragOver={(event) => {
                    if (editable) event.preventDefault();
               }}
               onDrop={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onDrop(task.id);
               }}
               style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: highlighted
                         ? "var(--border-focus)"
                         : "var(--border-hairline)",
                    opacity: busy ? 0.65 : 1,
               }}
               data-task-id={task.id}
               className={`group cursor-pointer rounded-md border p-3 transition-colors hover:border-[var(--border-input)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--border-input)] ${
                    highlighted ? "ring-1 ring-[var(--border-focus)]" : ""
               }`}
          >
               <div className="flex items-start gap-1.5">
                    {editable && (
                         <GripVertical
                              aria-hidden="true"
                              className="mt-0.5 h-3.5 w-3 shrink-0 cursor-grab text-[var(--text-muted)] opacity-0 group-hover:opacity-100"
                         />
                    )}
                    <h3 className="min-w-0 flex-1 break-words text-xs font-medium leading-relaxed">
                         {task.title}
                    </h3>
                    <span
                         style={{
                              backgroundColor:
                                   task.priority === "URGENT" || task.priority === "HIGH"
                                        ? "var(--danger-bg)"
                                        : "var(--bg-subtle)",
                              color:
                                   task.priority === "URGENT" || task.priority === "HIGH"
                                        ? "var(--danger-text)"
                                        : "var(--text-muted)",
                         }}
                         className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-medium"
                    >
                         {task.priority.toLowerCase()}
                    </span>
               </div>
               {task.description && (
                    <p
                         style={{ color: "var(--text-secondary)" }}
                         className="mt-1.5 line-clamp-3 text-[10px] leading-relaxed"
                    >
                         {task.description}
                    </p>
               )}
               {(task.assignee || task.dueDate || task.linkedDoc) && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                         {task.assignee && (
                              <span
                                   title={`${task.assignee.name} · ${task.assignee.email}`}
                                   style={{ color: "var(--text-secondary)" }}
                                   className="inline-flex min-w-0 items-center gap-1.5 text-[10px]"
                              >
                                   <span
                                        aria-hidden="true"
                                        style={{
                                             backgroundColor: "var(--bg-subtle)",
                                             color: "var(--text-secondary)",
                                        }}
                                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-semibold"
                                   >
                                        {initials(task.assignee.name)}
                                   </span>
                                   <span className="max-w-28 truncate">{task.assignee.name}</span>
                              </span>
                         )}
                         {task.dueDate && (
                              <span
                                   style={{
                                        color: isOverdue(task.dueDate)
                                             ? "var(--danger-text)"
                                             : "var(--text-muted)",
                                   }}
                                   className="inline-flex items-center gap-1 font-mono text-[9px] tabular-nums"
                              >
                                   <CalendarDays className="h-3 w-3" />
                                   {formatDueDate(task.dueDate)}
                              </span>
                         )}
                         {task.linkedDoc && (
                              <Link
                                   href={`/w/${encodeURIComponent(workspaceSlug)}/docs/${encodeURIComponent(task.linkedDoc.id)}`}
                                   onClick={(event) => event.stopPropagation()}
                                   title={task.linkedDoc.title}
                                   style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        color: "var(--text-secondary)",
                                   }}
                                   className="inline-flex max-w-full items-center gap-1 rounded px-1.5 py-0.5 text-[9px] hover:underline"
                              >
                                   <FileText className="h-3 w-3 shrink-0" />
                                   <span className="truncate">Open doc · {task.linkedDoc.title}</span>
                              </Link>
                         )}
                    </div>
               )}
               {editable && (
                    <div className="mt-2 flex items-center justify-end gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                         {previousColumn && (
                              <button
                                   type="button"
                                   disabled={busy}
                                   onClick={(event) => {
                                        event.stopPropagation();
                                        onMove(previousColumn.status, 2_147_483_647);
                                   }}
                                   title={`Move to ${previousColumn.label}`}
                                   aria-label={`Move ${task.title} to ${previousColumn.label}`}
                                   style={{ color: "var(--text-muted)" }}
                                   className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-[var(--bg-subtle)] disabled:cursor-wait disabled:opacity-40"
                              >
                                   <ArrowLeft className="h-3 w-3" />
                              </button>
                         )}
                         {nextColumn && (
                              <button
                                   type="button"
                                   disabled={busy}
                                   onClick={(event) => {
                                        event.stopPropagation();
                                        onMove(nextColumn.status, 2_147_483_647);
                                   }}
                                   title={`Move to ${nextColumn.label}`}
                                   aria-label={`Move ${task.title} to ${nextColumn.label}`}
                                   style={{ color: "var(--text-muted)" }}
                                   className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-[var(--bg-subtle)] disabled:cursor-wait disabled:opacity-40"
                              >
                                   <ArrowRight className="h-3 w-3" />
                              </button>
                         )}
                    </div>
               )}
          </article>
     );
}

export function WorkspaceTasksBoardView() {
     const { currentWorkspace } = useWorkspace();
     const [tasks, setTasks] = useState<TaskItem[]>([]);
     const [members, setMembers] = useState<WorkspaceMemberItem[]>([]);
     const [loading, setLoading] = useState(true);
     const [membersError, setMembersError] = useState<string | null>(null);
     const [error, setError] = useState<string | null>(null);
     const [createOpen, setCreateOpen] = useState(false);
     const [creating, setCreating] = useState(false);
     const [search, setSearch] = useState("");
     const [statusFilter, setStatusFilter] = useState("");
     const [priorityFilter, setPriorityFilter] = useState("");
     const [assigneeFilter, setAssigneeFilter] = useState("");
     const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
     const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
     const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
     const [boardConnection, setBoardConnection] =
          useState<TaskBoardConnectionStatus>("connecting");
     const [dropTarget, setDropTarget] = useState<{ status: TaskStatus; position: number } | null>(
          null,
     );
     const searchRef = useRef<HTMLInputElement>(null);
     const taskLoadSequenceRef = useRef(0);
     const eventRefreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
     const selectedTaskIdRef = useRef<string | null>(null);
     const canEdit =
          currentWorkspace?.role === "OWNER" || currentWorkspace?.role === "EDITOR";
     const workspaceId = currentWorkspace?.id;

     const loadTasks = useCallback(async (showLoading = true) => {
          if (!workspaceId) return;
          const requestSequence = ++taskLoadSequenceRef.current;
          if (showLoading) {
               setLoading(true);
               setError(null);
          }
          try {
               const response = await taskApi.listTasks(workspaceId);
               if (requestSequence === taskLoadSequenceRef.current) {
                    setTasks(normalizeColumnPositions(response.tasks));
               }
          } catch (loadError) {
               if (requestSequence === taskLoadSequenceRef.current) {
                    setError(getErrorMessage(loadError, "Unable to load workspace tasks."));
               }
          } finally {
               if (requestSequence === taskLoadSequenceRef.current) {
                    setLoading(false);
               }
          }
     }, [workspaceId]);

     useEffect(() => {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- Load tasks when the active workspace changes.
          void loadTasks();
     }, [loadTasks]);

     useEffect(() => {
          if (!workspaceId) return;
          let active = true;
          void workspaceApi
               .listMembers(workspaceId)
               .then(({ members: workspaceMembers }) => {
                    if (active) {
                         setMembers(workspaceMembers);
                         setMembersError(null);
                    }
               })
               .catch((memberLoadError: unknown) => {
                    if (active) {
                         setMembersError(
                              getErrorMessage(memberLoadError, "Unable to load workspace members."),
                         );
                    }
               });
          return () => {
               active = false;
          };
     }, [workspaceId]);

     useEffect(() => {
          const handleShortcut = (event: KeyboardEvent) => {
               if (
                    event.key !== "/" ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.altKey ||
                    event.target instanceof HTMLInputElement ||
                    event.target instanceof HTMLTextAreaElement ||
                    (event.target instanceof HTMLElement && event.target.isContentEditable)
               ) {
                    return;
               }
               event.preventDefault();
               searchRef.current?.focus();
          };
          window.addEventListener("keydown", handleShortcut);
          return () => window.removeEventListener("keydown", handleShortcut);
     }, []);

     const handleBoardEvent = useCallback((event: TaskBoardEvent) => {
          if (event.type === "task:deleted") {
               setTasks((current) =>
                    normalizeColumnPositions(current.filter((task) => task.id !== event.taskId)),
               );
               if (selectedTaskIdRef.current === event.taskId) {
                    setSelectedTaskId(null);
                    updateTaskIdInUrl(null);
                    setError("This task was deleted by another collaborator.");
               }
          } else {
               setTasks((current) => {
                    const existing = current.find((task) => task.id === event.taskId);
                    if (
                         existing &&
                         Date.parse(existing.updatedAt) > Date.parse(event.task.updatedAt)
                    ) {
                         return current;
                    }
                    return normalizeColumnPositions([
                         ...current.filter((task) => task.id !== event.taskId),
                         event.task,
                    ]);
               });
          }

          if (eventRefreshTimerRef.current) clearTimeout(eventRefreshTimerRef.current);
          eventRefreshTimerRef.current = setTimeout(() => {
               eventRefreshTimerRef.current = null;
               void loadTasks(false);
          }, 100);
     }, [loadTasks]);

     useEffect(() => {
          if (!workspaceId) return;
          const room = createTaskBoardRoom({
               workspaceId,
               onStatusChange: setBoardConnection,
               onEvent: handleBoardEvent,
               onError: setError,
          });
          return () => {
               room.destroy();
               if (eventRefreshTimerRef.current) {
                    clearTimeout(eventRefreshTimerRef.current);
                    eventRefreshTimerRef.current = null;
               }
          };
     }, [handleBoardEvent, workspaceId]);

     useEffect(() => {
          selectedTaskIdRef.current = selectedTaskId;
     }, [selectedTaskId]);

     useEffect(() => {
          if (loading || typeof window === "undefined") return;
          const taskId = new URLSearchParams(window.location.search).get("taskId");
          if (!taskId || !tasks.some((task) => task.id === taskId)) return;
          const frame = requestAnimationFrame(() => {
               setSelectedTaskId(taskId);
               selectedTaskIdRef.current = taskId;
               setSearch("");
               setStatusFilter("");
               setPriorityFilter("");
               setAssigneeFilter("");
               Array.from(document.querySelectorAll<HTMLElement>("[data-task-id]"))
                    .find((element) => element.dataset.taskId === taskId)
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
          });
          return () => cancelAnimationFrame(frame);
     }, [loading, tasks]);

     const visibleTasks = useMemo(() => {
          const normalizedSearch = search.trim().toLocaleLowerCase();
          return tasks.filter(
               (task) =>
                    (!statusFilter || task.status === statusFilter) &&
                    (!priorityFilter || task.priority === priorityFilter) &&
                    (!assigneeFilter ||
                         (assigneeFilter === "unassigned"
                              ? task.assigneeId === null
                              : task.assigneeId === assigneeFilter)) &&
                    (!normalizedSearch ||
                         `${task.title} ${task.description} ${task.assignee?.name ?? ""} ${task.linkedDoc?.title ?? ""}`
                              .toLocaleLowerCase()
                              .includes(normalizedSearch)),
          );
     }, [assigneeFilter, priorityFilter, search, statusFilter, tasks]);

     const handleCreate = async (payload: CreateTaskPayload) => {
          if (!workspaceId) throw new Error("No active workspace selected.");
          setCreating(true);
          setError(null);
          try {
               const response = await taskApi.createTask(workspaceId, payload);
               setTasks((current) => normalizeColumnPositions([...current, response.task]));
               setCreateOpen(false);
          } catch (createError) {
               setError(getErrorMessage(createError, "Unable to create task."));
               throw createError;
          } finally {
               setCreating(false);
          }
     };

     const moveTask = async (
          taskId: string,
          status: TaskStatus,
          requestedPosition: number,
     ) => {
          if (!workspaceId || !canEdit || pendingTaskId) return;
          const snapshot = tasks;
          const moved = snapshot.find((task) => task.id === taskId);
          if (!moved) return;
          const destination = snapshot
               .filter((task) => task.status === status && task.id !== taskId)
               .sort((a, b) => a.position - b.position);
          const position = Math.min(requestedPosition, destination.length);
          destination.splice(position, 0, { ...moved, status });
          const optimistic = snapshot
               .filter((task) => task.status !== status && task.id !== taskId)
               .concat(destination);
          const reindexed = normalizeColumnPositions(optimistic);
          setTasks(reindexed);
          setPendingTaskId(taskId);
          setError(null);
          const payload: UpdateTaskPayload = { status, position };
          try {
               const response = await taskApi.updateTask(workspaceId, taskId, payload);
               setTasks((current) =>
                    normalizeColumnPositions(
                         current.map((task) =>
                              task.id === taskId ? { ...response.task } : task,
                         ),
                    ),
               );
          } catch (moveError) {
               setTasks(snapshot);
               setError(
                    `${getErrorMessage(moveError, "Unable to move task.")} Your board changes were rolled back.`,
               );
          } finally {
               setPendingTaskId(null);
               setDraggedTaskId(null);
               setDropTarget(null);
          }
     };

     const handleDrop = (status: TaskStatus, position: number) => {
          if (!draggedTaskId) return;
          const task = tasks.find((item) => item.id === draggedTaskId);
          if (!task || (task.status === status && task.position === position)) {
               setDraggedTaskId(null);
               setDropTarget(null);
               return;
          }
          void moveTask(draggedTaskId, status, position);
     };

     const updateTaskInBoard = (updatedTask: TaskItem) => {
          setTasks((current) => {
               const existing = current.find((task) => task.id === updatedTask.id);
               if (
                    existing &&
                    Date.parse(existing.updatedAt) > Date.parse(updatedTask.updatedAt)
               ) {
                    return current;
               }
               return normalizeColumnPositions([
                    ...current.filter((task) => task.id !== updatedTask.id),
                    updatedTask,
               ]);
          });
     };

     const removeTaskFromBoard = (taskId: string) => {
          setTasks((current) =>
               normalizeColumnPositions(current.filter((task) => task.id !== taskId)),
          );
          setSelectedTaskId((current) => (current === taskId ? null : current));
          if (selectedTaskIdRef.current === taskId) updateTaskIdInUrl(null);
     };

     const openTask = (taskId: string) => {
          setSelectedTaskId(taskId);
          selectedTaskIdRef.current = taskId;
          updateTaskIdInUrl(taskId);
     };

     const closeTask = () => {
          setSelectedTaskId(null);
          selectedTaskIdRef.current = null;
          updateTaskIdInUrl(null);
     };

     const selectedTask =
          tasks.find((task) => task.id === selectedTaskId) ?? null;

     if (!currentWorkspace) return null;

     return (
          <section className="space-y-5">
               <header className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                         <div className="flex items-baseline gap-2.5">
                              <h1 className="text-xl font-semibold tracking-tight">Tasks</h1>
                              <span
                                   style={{ color: "var(--text-muted)" }}
                                   className="font-mono text-[11px] tabular-nums"
                              >
                                   {visibleTasks.length}
                              </span>
                              <span
                                   aria-live="polite"
                                   title={`Task board sync: ${boardConnection}`}
                                   style={{ color: "var(--text-secondary)" }}
                                   className="inline-flex w-[5.75rem] items-center gap-1.5 text-[10px]"
                              >
                                   <span
                                        aria-hidden="true"
                                        style={{
                                             backgroundColor:
                                                  boardConnection === "live"
                                                       ? "var(--success-text)"
                                                       : boardConnection === "offline"
                                                         ? "var(--text-muted)"
                                                         : "var(--border-input)",
                                        }}
                                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                                   />
                                   {boardConnection === "live"
                                        ? "Live"
                                        : boardConnection === "offline"
                                          ? "Offline"
                                          : boardConnection === "reconnecting"
                                            ? "Reconnecting..."
                                            : "Connecting"}
                              </span>
                              {!canEdit && (
                                   <span
                                        style={{
                                             borderColor: "var(--border-hairline)",
                                             color: "var(--text-muted)",
                                        }}
                                        className="rounded border px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide"
                                   >
                                        View only
                                   </span>
                              )}
                         </div>
                         <p style={{ color: "var(--text-muted)" }} className="mt-1 text-[11px]">
                              Plan and track work across your workspace.
                         </p>
                    </div>
                    {canEdit && (
                         <button
                              type="button"
                              onClick={() => setCreateOpen(true)}
                              disabled={creating}
                              style={{
                                   backgroundColor: "var(--cta-bg)",
                                   color: "var(--cta-fg)",
                              }}
                              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[11px] font-medium disabled:opacity-50"
                         >
                              <Plus className="h-3.5 w-3.5" />
                              New Task
                         </button>
                    )}
               </header>

               <div className="flex flex-wrap items-center gap-2">
                    <label className="relative min-w-48 flex-1 sm:max-w-xs">
                         <span className="sr-only">Search tasks</span>
                         <Search
                              aria-hidden="true"
                              className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                              style={{ color: "var(--text-muted)" }}
                         />
                         <input
                              ref={searchRef}
                              value={search}
                              onChange={(event) => setSearch(event.target.value)}
                              placeholder="Search tasks"
                              aria-label="Search tasks"
                              style={{
                                   backgroundColor: "var(--bg-surface)",
                                   borderColor: "var(--border-hairline)",
                                   color: "var(--text-primary)",
                              }}
                              className="h-9 w-full rounded-md border pl-8 pr-8 text-[11px] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
                         />
                         {search ? (
                              <button
                                   type="button"
                                   onClick={() => setSearch("")}
                                   aria-label="Clear search"
                                   style={{ color: "var(--text-muted)" }}
                                   className="absolute right-2 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded hover:bg-[var(--bg-subtle)]"
                              >
                                   <X className="h-3 w-3" />
                              </button>
                         ) : (
                              <kbd
                                   style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        color: "var(--text-muted)",
                                   }}
                                   className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-[9px]"
                              >
                                   /
                              </kbd>
                         )}
                    </label>
                    <FilterSelect
                         label="Filter by status"
                         value={statusFilter}
                         onChange={setStatusFilter}
                    >
                         <option value="">All statuses</option>
                         {columns.map((column) => (
                              <option key={column.status} value={column.status}>
                                   {column.label}
                              </option>
                         ))}
                    </FilterSelect>
                    <FilterSelect
                         label="Filter by priority"
                         value={priorityFilter}
                         onChange={setPriorityFilter}
                    >
                         <option value="">All priorities</option>
                         {priorities.map((priority) => (
                              <option key={priority} value={priority}>
                                   {priority[0]}{priority.slice(1).toLowerCase()}
                              </option>
                         ))}
                    </FilterSelect>
                    <FilterSelect
                         label="Filter by assignee"
                         value={assigneeFilter}
                         onChange={setAssigneeFilter}
                    >
                         <option value="">All assignees</option>
                         <option value="unassigned">Unassigned</option>
                         {members.map((member) => (
                              <option key={member.userId} value={member.userId}>
                                   {member.user.name}
                              </option>
                         ))}
                    </FilterSelect>
               </div>
               {membersError && (
                    <p role="status" style={{ color: "var(--text-muted)" }} className="text-[10px]">
                         Assignee filters unavailable: {membersError}
                    </p>
               )}
               {error && (
                    <div
                         role="alert"
                         style={{
                              backgroundColor: "var(--danger-bg)",
                              borderColor: "var(--danger-border)",
                              color: "var(--danger-text)",
                         }}
                         className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-[11px]"
                    >
                         <span className="flex items-center gap-1.5">
                              <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                              {error}
                         </span>
                         <button
                              type="button"
                              onClick={() => void loadTasks()}
                              style={{ color: "var(--danger-text)" }}
                              className="cursor-pointer underline underline-offset-2"
                         >
                              Retry
                         </button>
                    </div>
               )}

               {loading ? (
                    <div className="grid gap-3 overflow-hidden md:grid-cols-2 xl:grid-cols-4">
                         {columns.map((column) => (
                              <div
                                   key={column.status}
                                   style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        borderColor: "var(--border-hairline)",
                                   }}
                                   className="min-h-72 rounded-lg border p-3"
                              >
                                   <div className="mb-4 h-4 w-24 animate-pulse rounded bg-[var(--bg-hover)]" />
                                   <div className="space-y-2.5">
                                        {[0, 1, 2].map((item) => (
                                             <div
                                                  key={item}
                                                  style={{
                                                       backgroundColor: "var(--bg-surface)",
                                                       borderColor: "var(--border-hairline)",
                                                  }}
                                                  className="h-24 animate-pulse rounded-md border"
                                             />
                                        ))}
                                   </div>
                              </div>
                         ))}
                    </div>
               ) : error && tasks.length === 0 ? (
                    <div
                         style={{
                              backgroundColor: "var(--bg-surface)",
                              borderColor: "var(--border-hairline)",
                         }}
                         className="rounded-lg border px-4 py-10 text-center"
                    >
                         <p style={{ color: "var(--text-secondary)" }} className="text-xs">
                              Tasks could not be loaded.
                         </p>
                         <button
                              type="button"
                              onClick={() => void loadTasks()}
                              style={{ color: "var(--text-primary)" }}
                              className="mt-2 cursor-pointer text-[11px] underline underline-offset-2"
                         >
                              Try again
                         </button>
                    </div>
               ) : (
                    <div className="-mx-1 overflow-x-auto px-1 pb-2">
                         <div className="grid min-w-[980px] grid-cols-4 items-start gap-3">
                              {columns.map((column) => {
                                   const columnTasks = visibleTasks
                                        .filter((task) => task.status === column.status)
                                        .sort((a, b) => a.position - b.position);
                                   const isDropTarget = dropTarget?.status === column.status;
                                   return (
                                        <section
                                             key={column.status}
                                             aria-label={`${column.label} tasks`}
                                             onDragOver={(event) => {
                                                  if (!canEdit) return;
                                                  event.preventDefault();
                                                  setDropTarget({
                                                       status: column.status,
                                                       position: tasks.filter(
                                                            (task) => task.status === column.status,
                                                       ).length,
                                                  });
                                             }}
                                             onDragLeave={(event) => {
                                                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                                                       setDropTarget(null);
                                                  }
                                             }}
                                             onDrop={(event) => {
                                                  event.preventDefault();
                                                  handleDrop(
                                                       column.status,
                                                       dropTarget?.position ??
                                                            tasks.filter(
                                                                 (task) => task.status === column.status,
                                                            ).length,
                                                  );
                                             }}
                                             style={{
                                                  backgroundColor: "var(--bg-subtle)",
                                                  borderColor: isDropTarget
                                                       ? "var(--border-input)"
                                                       : "var(--border-hairline)",
                                             }}
                                             className="min-h-56 rounded-lg border p-2.5"
                                        >
                                             <header className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
                                                  <h2 className="text-[11px] font-semibold">
                                                       {column.label}
                                                  </h2>
                                                  <span
                                                       style={{
                                                            backgroundColor: "var(--bg-surface)",
                                                            color: "var(--text-muted)",
                                                       }}
                                                       className="inline-flex h-5 min-w-5 items-center justify-center rounded px-1 font-mono text-[9px] tabular-nums"
                                                  >
                                                       {columnTasks.length}
                                                  </span>
                                             </header>
                                             <div className="space-y-2">
                                                  {columnTasks.map((task, index) => (
                                                       <div
                                                            key={task.id}
                                                            onDragOver={(event) => {
                                                                 if (!canEdit) return;
                                                                 event.preventDefault();
                                                                 event.stopPropagation();
                                                                 setDropTarget({
                                                                      status: column.status,
                                                                      position: index,
                                                                 });
                                                            }}
                                                            className={
                                                                 draggedTaskId &&
                                                                 dropTarget?.status === column.status &&
                                                                 dropTarget.position === index
                                                                      ? "border-t-2 border-[var(--border-input)] pt-1"
                                                                      : ""
                                                            }
                                                       >
                                                            <TaskCard
                                                                 task={task}
                                                                 workspaceSlug={currentWorkspace.slug}
                                                                 editable={canEdit}
                                                                 busy={pendingTaskId === task.id}
                                                                 highlighted={selectedTaskId === task.id}
                                                                 onOpen={() => openTask(task.id)}
                                                                 onMove={(status, position) =>
                                                                      void moveTask(task.id, status, position)
                                                                 }
                                                                 onDragStart={setDraggedTaskId}
                                                                 onDragEnd={() => {
                                                                      setDraggedTaskId(null);
                                                                      setDropTarget(null);
                                                                 }}
                                                                 onDrop={() =>
                                                                      handleDrop(
                                                                           column.status,
                                                                           task.position,
                                                                      )
                                                                 }
                                                            />
                                                       </div>
                                                  ))}
                                                  {columnTasks.length === 0 && (
                                                       <div
                                                            style={{
                                                                 borderColor: isDropTarget
                                                                      ? "var(--border-input)"
                                                                      : "var(--border-hairline)",
                                                                 color: "var(--text-muted)",
                                                            }}
                                                            className="flex min-h-24 items-center justify-center rounded-md border border-dashed px-3 text-center text-[10px]"
                                                       >
                                                            {visibleTasks.length === 0
                                                                 ? "No tasks match these filters."
                                                                 : "No tasks in this column."}
                                                       </div>
                                                  )}
                                             </div>
                                        </section>
                                   );
                              })}
                         </div>
                    </div>
               )}
               {!loading && tasks.length === 0 && !error && (
                    <div
                         style={{
                              backgroundColor: "var(--bg-surface)",
                              borderColor: "var(--border-hairline)",
                         }}
                         className="rounded-lg border px-4 py-8 text-center"
                    >
                         <Check
                              className="mx-auto h-4 w-4"
                              style={{ color: "var(--success-text)" }}
                         />
                         <p className="mt-2 text-xs font-medium">Your board is clear</p>
                         <p style={{ color: "var(--text-muted)" }} className="mt-1 text-[10px]">
                              {canEdit
                                   ? "Create a task to start organizing workspace work."
                                   : "There are no tasks in this workspace yet."}
                         </p>
                    </div>
               )}

               <TaskCreateDialog
                    open={createOpen}
                    members={members}
                    onClose={() => setCreateOpen(false)}
                    onCreate={handleCreate}
               />
               <TaskDetailDrawer
                    task={selectedTask}
                    workspaceId={workspaceId ?? ""}
                    workspaceSlug={currentWorkspace.slug}
                    members={members}
                    editable={canEdit}
                    onClose={closeTask}
                    onTaskUpdated={updateTaskInBoard}
                    onTaskDeleted={removeTaskFromBoard}
               />
          </section>
     );
}
