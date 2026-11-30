"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
     ArrowRight,
     CalendarDays,
     CheckCheck,
     CircleDashed,
     FileText,
     Plus,
     Shield,
     Users,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { useWorkspace } from "@/features/workspace";
import type { WorkspaceMemberItem } from "@/features/workspace";
import { docApi } from "@/features/workspace-docs/api/doc.api";
import type { WorkspaceDoc } from "@/features/workspace-docs/types/doc.types";
import { taskApi } from "@/features/workspace-tasks";
import type { TaskItem, TaskStatus } from "@/features/workspace-tasks";
import { useWorkspaceOverview } from "../hooks/use-workspace-overview";

const activeStatuses: TaskStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW"];

function initials(name: string): string {
     return name
          .trim()
          .split(/\s+/u)
          .slice(0, 2)
          .map((part) => part[0] ?? "")
          .join("")
          .toUpperCase();
}

function formatDate(value: string, withTime = false): string {
     const date = new Date(value);
     if (Number.isNaN(date.getTime())) return "Date unavailable";
     return new Intl.DateTimeFormat(undefined, {
          month: "short",
          day: "numeric",
          ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
     }).format(date);
}

function displayStatus(status: TaskStatus): string {
     switch (status) {
          case "TODO":
               return "To do";
          case "IN_PROGRESS":
               return "In progress";
          case "IN_REVIEW":
               return "In review";
          case "DONE":
               return "Done";
     }
}

function displayPriority(priority: TaskItem["priority"]): string {
     return priority[0] + priority.slice(1).toLowerCase();
}

function OverviewSkeleton() {
     return (
          <div aria-label="Loading workspace overview" className="space-y-6">
               <div className="flex items-center justify-between gap-4">
                    <div className="space-y-2">
                         <div className="h-6 w-52 animate-pulse rounded bg-[var(--bg-subtle)]" />
                         <div className="h-3 w-36 animate-pulse rounded bg-[var(--bg-subtle)]" />
                    </div>
                    <div className="h-8 w-32 animate-pulse rounded bg-[var(--bg-subtle)]" />
               </div>
               <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }, (_, index) => (
                         <div
                              key={index}
                              className="h-24 animate-pulse rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                         />
                    ))}
               </div>
               <div className="grid gap-4 lg:grid-cols-2">
                    {[0, 1].map((item) => (
                         <div
                              key={item}
                              className="h-72 animate-pulse rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                         />
                    ))}
               </div>
          </div>
     );
}

function SummaryCard({
     href,
     label,
     value,
     icon: Icon,
}: {
     href: string;
     label: string;
     value: number;
     icon: typeof CircleDashed;
}) {
     return (
          <Link
               href={href}
               style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-hairline)",
               }}
               className="group rounded-lg border p-4 transition-colors hover:bg-[var(--bg-subtle)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--border-focus)]"
          >
               <div className="flex items-center justify-between gap-3">
                    <span
                         style={{ color: "var(--text-secondary)" }}
                         className="text-xs font-medium"
                    >
                         {label}
                    </span>
                    <Icon
                         aria-hidden="true"
                         style={{ color: "var(--text-muted)" }}
                         className="h-4 w-4"
                    />
               </div>
               <div className="mt-3 flex items-end justify-between">
                    <span className="text-2xl font-semibold leading-none tabular-nums">
                         {value}
                    </span>
                    <ArrowRight
                         aria-hidden="true"
                         style={{ color: "var(--text-muted)" }}
                         className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                    />
               </div>
          </Link>
     );
}

function TaskRow({
     task,
     slug,
}: {
     task: TaskItem;
     slug: string;
}) {
     return (
          <Link
               href={`/w/${encodeURIComponent(slug)}/tasks?taskId=${encodeURIComponent(task.id)}`}
               style={{ borderColor: "var(--border-hairline)" }}
               className="flex min-w-0 items-start justify-between gap-3 border-b py-3 last:border-b-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--border-focus)]"
          >
               <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                         <span className="truncate text-xs font-medium">{task.title}</span>
                         <span
                              style={{
                                   backgroundColor: "var(--bg-subtle)",
                                   color: "var(--text-secondary)",
                              }}
                              className="shrink-0 rounded px-1.5 py-0.5 text-[10px]"
                         >
                              {displayStatus(task.status)}
                         </span>
                         <span
                              style={{
                                   borderColor: "var(--border-hairline)",
                                   color:
                                        task.priority === "URGENT" || task.priority === "HIGH"
                                             ? "var(--accent-warm)"
                                             : "var(--text-muted)",
                              }}
                              className="shrink-0 rounded border px-1.5 py-0.5 text-[10px]"
                         >
                              {displayPriority(task.priority)}
                         </span>
                    </div>
                    {task.linkedDocTitle && (
                         <span
                              style={{ color: "var(--text-muted)" }}
                              className="mt-1.5 inline-flex max-w-full items-center gap-1 text-[10px]"
                         >
                              <FileText aria-hidden="true" className="h-3 w-3 shrink-0" />
                              <span className="truncate">{task.linkedDocTitle}</span>
                         </span>
                    )}
               </div>
               {task.dueDate && (
                    <time
                         dateTime={task.dueDate}
                         style={{ color: "var(--text-muted)" }}
                         className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-[10px] tabular-nums"
                    >
                         <CalendarDays aria-hidden="true" className="h-3 w-3" />
                         {formatDate(task.dueDate)}
                    </time>
               )}
          </Link>
     );
}

function RecentDocumentRow({
     document,
     slug,
}: {
     document: WorkspaceDoc;
     slug: string;
}) {
     return (
          <Link
               href={`/w/${encodeURIComponent(slug)}/docs/${encodeURIComponent(document.id)}`}
               style={{ borderColor: "var(--border-hairline)" }}
               className="flex items-center gap-3 border-b py-3 last:border-b-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--border-focus)]"
          >
               <span
                    style={{
                         backgroundColor: "var(--bg-subtle)",
                         color: "var(--text-secondary)",
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
               >
                    <FileText aria-hidden="true" className="h-3.5 w-3.5" />
               </span>
               <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">
                         {document.title}
                    </span>
                    <time
                         dateTime={document.updatedAt}
                         style={{ color: "var(--text-muted)" }}
                         className="mt-1 block text-[10px] tabular-nums"
                    >
                         Updated {formatDate(document.updatedAt, true)}
                    </time>
               </span>
               <ArrowRight
                    aria-hidden="true"
                    style={{ color: "var(--text-muted)" }}
                    className="h-3.5 w-3.5 shrink-0"
               />
          </Link>
     );
}

function TeamMember({
     member,
}: {
     member: WorkspaceMemberItem;
}) {
     return (
          <div className="flex min-w-0 items-center gap-2.5 py-1">
               <span
                    aria-hidden="true"
                    style={{
                         backgroundColor: "var(--bg-subtle)",
                         color: "var(--text-secondary)",
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-medium"
               >
                    {initials(member.user.name)}
               </span>
               <span className="min-w-0">
                    <span className="block max-w-36 truncate text-xs font-medium">
                         {member.user.name}
                    </span>
                    <span
                         style={{ color: "var(--text-muted)" }}
                         className="mt-0.5 block text-[10px]"
                    >
                         {member.role}
                    </span>
               </span>
          </div>
     );
}

function QuickTaskDialog({
     onClose,
     onCreate,
}: {
     onClose: () => void;
     onCreate: (title: string) => Promise<void>;
}) {
     const [title, setTitle] = useState("");
     const [creating, setCreating] = useState(false);
     const [error, setError] = useState<string | null>(null);

     const submit = async (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          setCreating(true);
          setError(null);
          try {
               await onCreate(title.trim());
          } catch (createError) {
               setError(
                    createError instanceof Error
                         ? createError.message
                         : "Unable to create task.",
               );
          } finally {
               setCreating(false);
          }
     };

     return (
          <div
               className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
               onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !creating) onClose();
               }}
          >
               <section
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="overview-task-dialog-title"
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                    }}
                    className="w-full max-w-md rounded-lg border"
               >
                    <div
                         style={{ borderColor: "var(--border-hairline)" }}
                         className="border-b px-5 py-4"
                    >
                         <h2
                              id="overview-task-dialog-title"
                              className="text-sm font-semibold"
                         >
                              Create a task
                         </h2>
                         <p
                              style={{ color: "var(--text-muted)" }}
                              className="mt-1 text-[11px]"
                         >
                              Add a task to this workspace&apos;s board.
                         </p>
                    </div>
                    <form onSubmit={(event) => void submit(event)} className="space-y-4 p-5">
                         <label className="block">
                              <span className="mb-1.5 block text-[11px] font-medium">
                                   Task title
                              </span>
                              <input
                                   autoFocus
                                   required
                                   maxLength={200}
                                   value={title}
                                   onChange={(event) => setTitle(event.target.value)}
                                   placeholder="What needs to be done?"
                                   style={{
                                        backgroundColor: "var(--bg-canvas)",
                                        borderColor: "var(--border-input)",
                                        color: "var(--text-primary)",
                                   }}
                                   className="h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-[var(--border-focus)]"
                              />
                         </label>
                         {error && (
                              <p
                                   role="alert"
                                   style={{ color: "var(--danger-text)" }}
                                   className="text-[11px]"
                              >
                                   {error}
                              </p>
                         )}
                         <div className="flex justify-end gap-2">
                              <button
                                   type="button"
                                   onClick={onClose}
                                   disabled={creating}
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
                                   disabled={creating || !title.trim()}
                                   style={{
                                        backgroundColor: "var(--cta-bg)",
                                        color: "var(--cta-fg)",
                                   }}
                                   className="h-8 cursor-pointer rounded-md px-3 text-[11px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                   {creating ? "Creating..." : "Create task"}
                              </button>
                         </div>
                    </form>
               </section>
          </div>
     );
}

export function WorkspaceOverviewView() {
     const router = useRouter();
     const { user } = useAuth();
     const { currentWorkspace } = useWorkspace();
     const workspaceId = currentWorkspace?.id;
     const {
          documents,
          tasks,
          members,
          loading,
          error,
          reload,
     } = useWorkspaceOverview(workspaceId);
     const [creatingDoc, setCreatingDoc] = useState(false);
     const [taskDialogOpen, setTaskDialogOpen] = useState(false);
     const [quickActionError, setQuickActionError] = useState<string | null>(null);

     const canCreate =
          currentWorkspace?.role === "OWNER" || currentWorkspace?.role === "EDITOR";
     const canManageMembers = currentWorkspace?.role === "OWNER";
     const workspacePath = `/w/${encodeURIComponent(currentWorkspace?.slug ?? "")}`;

     const openTasks = useMemo(
          () => tasks.filter((task) => activeStatuses.includes(task.status)),
          [tasks],
     );
     const assignedToMeCount = useMemo(
          () =>
               tasks.filter(
                    (task) => task.assigneeId === user?.id && task.status !== "DONE",
               ).length,
          [tasks, user?.id],
     );
     const inReviewCount = useMemo(
          () => tasks.filter((task) => task.status === "IN_REVIEW").length,
          [tasks],
     );
     const visibleTasks = useMemo(
          () =>
               [...openTasks]
                    .sort((left, right) => {
                         const leftAssigned = left.assigneeId === user?.id ? 1 : 0;
                         const rightAssigned = right.assigneeId === user?.id ? 1 : 0;
                         return (
                              rightAssigned - leftAssigned ||
                              Date.parse(right.updatedAt) - Date.parse(left.updatedAt)
                         );
                    })
                    .slice(0, 6),
          [openTasks, user?.id],
     );
     const recentDocuments = useMemo(
          () =>
               [...documents]
                    .sort(
                         (left, right) =>
                              Date.parse(right.updatedAt) - Date.parse(left.updatedAt),
                    )
                    .slice(0, 5),
          [documents],
     );

     if (!currentWorkspace) return null;

     const createDoc = async () => {
          setCreatingDoc(true);
          setQuickActionError(null);
          try {
               const response = await docApi.createDoc(currentWorkspace.id);
               router.push(
                    `${workspacePath}/docs/${encodeURIComponent(response.document.id)}`,
               );
          } catch (createError) {
               setQuickActionError(
                    createError instanceof Error
                         ? createError.message
                         : "Unable to create document.",
               );
          } finally {
               setCreatingDoc(false);
          }
     };

     const createTask = async (title: string) => {
          const response = await taskApi.createTask(currentWorkspace.id, { title });
          setTaskDialogOpen(false);
          router.push(
               `${workspacePath}/tasks?taskId=${encodeURIComponent(response.task.id)}`,
          );
     };

     if (loading) return <OverviewSkeleton />;

     if (error) {
          return (
               <section
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                    }}
                    className="max-w-xl rounded-lg border p-6"
               >
                    <h1 className="text-base font-semibold">Overview unavailable</h1>
                    <p
                         role="alert"
                         style={{ color: "var(--text-secondary)" }}
                         className="mt-2 text-xs leading-relaxed"
                    >
                         {error}
                    </p>
                    <button
                         type="button"
                         onClick={() => void reload()}
                         style={{
                              backgroundColor: "var(--cta-bg)",
                              color: "var(--cta-fg)",
                         }}
                         className="mt-4 h-8 cursor-pointer rounded-md px-3 text-xs font-medium"
                    >
                         Retry
                    </button>
               </section>
          );
     }

     return (
          <section className="space-y-6">
               <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                    <div className="min-w-0">
                         <div className="flex flex-wrap items-center gap-2.5">
                              <h1 className="truncate text-xl font-semibold tracking-tight">
                                   {currentWorkspace.name}
                              </h1>
                              <span
                                   style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        borderColor: "var(--border-hairline)",
                                        color: "var(--text-secondary)",
                                   }}
                                   className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium"
                              >
                                   <Shield aria-hidden="true" className="h-3 w-3" />
                                   {currentWorkspace.role}
                              </span>
                         </div>
                         <p
                              style={{ color: "var(--text-secondary)" }}
                              className="mt-1.5 text-xs"
                         >
                              Your workspace at a glance
                         </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                         {canCreate && (
                              <>
                                   <button
                                        type="button"
                                        onClick={() => void createDoc()}
                                        disabled={creatingDoc}
                                        style={{
                                             backgroundColor: "var(--bg-surface)",
                                             borderColor: "var(--border-input)",
                                             color: "var(--text-primary)",
                                        }}
                                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium disabled:cursor-wait disabled:opacity-60"
                                   >
                                        <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                                        {creatingDoc ? "Creating..." : "New Doc"}
                                   </button>
                                   <button
                                        type="button"
                                        onClick={() => {
                                             setQuickActionError(null);
                                             setTaskDialogOpen(true);
                                        }}
                                        style={{
                                             backgroundColor: "var(--cta-bg)",
                                             color: "var(--cta-fg)",
                                        }}
                                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium"
                                   >
                                        <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                                        New Task
                                   </button>
                              </>
                         )}
                         {canManageMembers && (
                              <Link
                                   href={`${workspacePath}/members`}
                                   style={{
                                        backgroundColor: "var(--bg-surface)",
                                        borderColor: "var(--border-input)",
                                        color: "var(--text-primary)",
                                   }}
                                   className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium"
                              >
                                   <Users aria-hidden="true" className="h-3.5 w-3.5" />
                                   Manage Members
                              </Link>
                         )}
                    </div>
               </header>

               {quickActionError && (
                    <p
                         role="alert"
                         style={{ color: "var(--danger-text)" }}
                         className="text-xs"
                    >
                         {quickActionError}
                    </p>
               )}

               <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard
                         href={`${workspacePath}/tasks`}
                         label="Open Tasks"
                         value={openTasks.length}
                         icon={CircleDashed}
                    />
                    <SummaryCard
                         href={`${workspacePath}/tasks`}
                         label="Assigned to Me"
                         value={assignedToMeCount}
                         icon={CheckCheck}
                    />
                    <SummaryCard
                         href={`${workspacePath}/tasks`}
                         label="In Review"
                         value={inReviewCount}
                         icon={CircleDashed}
                    />
                    <SummaryCard
                         href={`${workspacePath}/docs`}
                         label="Documents"
                         value={documents.length}
                         icon={FileText}
                    />
               </div>

               <div className="grid gap-4 lg:grid-cols-2">
                    <section
                         style={{
                              backgroundColor: "var(--bg-surface)",
                              borderColor: "var(--border-hairline)",
                         }}
                         className="rounded-lg border p-4 sm:p-5"
                    >
                         <div className="flex items-start justify-between gap-3">
                              <div>
                                   <h2 className="text-sm font-semibold">Assigned &amp; active</h2>
                                   <p
                                        style={{ color: "var(--text-muted)" }}
                                        className="mt-1 text-[11px]"
                                   >
                                        Open work, with your tasks first
                                   </p>
                              </div>
                              <Link
                                   href={`${workspacePath}/tasks`}
                                   style={{ color: "var(--text-secondary)" }}
                                   className="inline-flex shrink-0 items-center gap-1 text-[11px] hover:text-[var(--text-primary)]"
                              >
                                   All tasks
                                   <ArrowRight aria-hidden="true" className="h-3 w-3" />
                              </Link>
                         </div>
                         {visibleTasks.length > 0 ? (
                              <div className="mt-3">
                                   {visibleTasks.map((task) => (
                                        <TaskRow
                                             key={task.id}
                                             task={task}
                                             slug={currentWorkspace.slug}
                                        />
                                   ))}
                              </div>
                         ) : (
                              <div className="flex min-h-40 flex-col items-center justify-center py-8 text-center">
                                   <CheckCheck
                                        aria-hidden="true"
                                        style={{ color: "var(--text-muted)" }}
                                        className="h-5 w-5"
                                   />
                                   <p className="mt-2 text-xs font-medium">No open tasks</p>
                                   <p
                                        style={{ color: "var(--text-muted)" }}
                                        className="mt-1 text-[11px]"
                                   >
                                        New work will show up here.
                                   </p>
                              </div>
                         )}
                    </section>

                    <section
                         style={{
                              backgroundColor: "var(--bg-surface)",
                              borderColor: "var(--border-hairline)",
                         }}
                         className="rounded-lg border p-4 sm:p-5"
                    >
                         <div className="flex items-start justify-between gap-3">
                              <div>
                                   <h2 className="text-sm font-semibold">Recent documents</h2>
                                   <p
                                        style={{ color: "var(--text-muted)" }}
                                        className="mt-1 text-[11px]"
                                   >
                                        Recently updated in this workspace
                                   </p>
                              </div>
                              <Link
                                   href={`${workspacePath}/docs`}
                                   style={{ color: "var(--text-secondary)" }}
                                   className="inline-flex shrink-0 items-center gap-1 text-[11px] hover:text-[var(--text-primary)]"
                              >
                                   All docs
                                   <ArrowRight aria-hidden="true" className="h-3 w-3" />
                              </Link>
                         </div>
                         {recentDocuments.length > 0 ? (
                              <div className="mt-3">
                                   {recentDocuments.map((document) => (
                                        <RecentDocumentRow
                                             key={document.id}
                                             document={document}
                                             slug={currentWorkspace.slug}
                                        />
                                   ))}
                              </div>
                         ) : (
                              <div className="flex min-h-40 flex-col items-center justify-center py-8 text-center">
                                   <FileText
                                        aria-hidden="true"
                                        style={{ color: "var(--text-muted)" }}
                                        className="h-5 w-5"
                                   />
                                   <p className="mt-2 text-xs font-medium">No documents yet</p>
                                   <p
                                        style={{ color: "var(--text-muted)" }}
                                        className="mt-1 text-[11px]"
                                   >
                                        Documents created by your team will appear here.
                                   </p>
                              </div>
                         )}
                    </section>
               </div>

               <section
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                    }}
                    className="rounded-lg border px-4 py-4 sm:px-5"
               >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                         <div>
                              <h2 className="text-sm font-semibold">Workspace team</h2>
                              <p
                                   style={{ color: "var(--text-muted)" }}
                                   className="mt-1 text-[11px] tabular-nums"
                              >
                                   {members.length} {members.length === 1 ? "member" : "members"}
                              </p>
                         </div>
                         <Link
                              href={`${workspacePath}/members`}
                              style={{ color: "var(--text-secondary)" }}
                              className="inline-flex items-center gap-1 text-[11px] hover:text-[var(--text-primary)]"
                         >
                              {canManageMembers ? "Manage members" : "View members"}
                              <ArrowRight aria-hidden="true" className="h-3 w-3" />
                         </Link>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
                         {members.map((member) => (
                              <TeamMember key={member.id} member={member} />
                         ))}
                         {members.length === 0 && (
                              <p
                                   style={{ color: "var(--text-muted)" }}
                                   className="py-2 text-[11px]"
                              >
                                   No team members found.
                              </p>
                         )}
                    </div>
               </section>
               {taskDialogOpen && (
                    <QuickTaskDialog
                         onClose={() => setTaskDialogOpen(false)}
                         onCreate={createTask}
                    />
               )}
          </section>
     );
}
