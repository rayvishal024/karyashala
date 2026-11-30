"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
     ArrowUpRight,
     Check,
     CircleAlert,
     LoaderCircle,
     Trash2,
     X,
} from "lucide-react";
import type { WorkspaceMemberItem } from "@/features/workspace/types/workspace.types";
import { ApiClientError } from "@/lib/api-client";
import { taskApi } from "../api/task.api";
import type {
     TaskItem,
     TaskPriority,
     TaskStatus,
     UpdateTaskPayload,
} from "../types/task.types";
import { TaskDeleteModal } from "./task-delete-modal";

const statuses: Array<{ value: TaskStatus; label: string }> = [
     { value: "TODO", label: "To Do" },
     { value: "IN_PROGRESS", label: "In Progress" },
     { value: "IN_REVIEW", label: "In Review" },
     { value: "DONE", label: "Done" },
];

const priorities: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function formatDateInput(value: string | null): string {
     if (!value) return "";
     const date = new Date(value);
     if (Number.isNaN(date.getTime())) return "";
     return [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
     ].join("-");
}

function formatMetadataDate(value: string): string {
     const date = new Date(value);
     if (Number.isNaN(date.getTime())) return "Unknown";
     return new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
     }).format(date);
}

function getErrorMessage(error: unknown, fallback: string): string {
     return error instanceof ApiClientError
          ? error.message
          : error instanceof Error
            ? error.message
            : fallback;
}

function fieldValue(task: TaskItem) {
     return {
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assigneeId: task.assigneeId ?? "",
          dueDate: formatDateInput(task.dueDate),
     };
}

type TaskFormValues = ReturnType<typeof fieldValue>;
type TaskFormField = keyof TaskFormValues;

export function TaskDetailDrawer({
     ...props
}: {
     task: TaskItem | null;
     workspaceId: string;
     workspaceSlug: string;
     members: WorkspaceMemberItem[];
     editable: boolean;
     onClose: () => void;
     onTaskUpdated: (task: TaskItem) => void;
     onTaskDeleted: (taskId: string) => void;
}) {
     if (!props.task) return null;
     return (
          <TaskDetailDrawerContent
               key={props.task.id}
               {...props}
               task={props.task}
          />
     );
}

function TaskDetailDrawerContent({
     task,
     workspaceId,
     workspaceSlug,
     members,
     editable,
     onClose,
     onTaskUpdated,
     onTaskDeleted,
}: {
     task: TaskItem;
     workspaceId: string;
     workspaceSlug: string;
     members: WorkspaceMemberItem[];
     editable: boolean;
     onClose: () => void;
     onTaskUpdated: (task: TaskItem) => void;
     onTaskDeleted: (taskId: string) => void;
}) {
     const [values, setValues] = useState(() => fieldValue(task));
     const [remoteNotice, setRemoteNotice] = useState<string | null>(null);
     const [saving, setSaving] = useState(false);
     const [saveError, setSaveError] = useState<string | null>(null);
     const [deleteOpen, setDeleteOpen] = useState(false);
     const [deleting, setDeleting] = useState(false);
     const [deleteError, setDeleteError] = useState<string | null>(null);
     const closeRef = useRef(onClose);
     const busyRef = useRef(false);
     const titleRef = useRef<HTMLInputElement>(null);
     const valuesRef = useRef(values);
     const dirtyFieldsRef = useRef(new Set<TaskFormField>());
     const previousTaskRef = useRef(task);
     const latestTaskRef = useRef(task);
     const savedUpdateAtRef = useRef<string | null>(null);

     useEffect(() => {
          latestTaskRef.current = task;
          const previousTask = previousTaskRef.current;
          if (previousTask.id === task.id && previousTask.updatedAt !== task.updatedAt) {
               const remoteValues = fieldValue(task);
               if (savedUpdateAtRef.current === task.updatedAt) {
                    dirtyFieldsRef.current.clear();
                    valuesRef.current = remoteValues;
                    setValues(remoteValues);
                    setRemoteNotice(null);
                    savedUpdateAtRef.current = null;
               } else {
                    const mergedValues = { ...remoteValues };
                    const preservedFields = new Set<TaskFormField>();
                    for (const field of dirtyFieldsRef.current) {
                         if (valuesRef.current[field] !== remoteValues[field]) {
                              Object.assign(mergedValues, {
                                   [field]: valuesRef.current[field],
                              });
                              preservedFields.add(field);
                         }
                    }
                    dirtyFieldsRef.current = preservedFields;
                    valuesRef.current = mergedValues;
                    setValues(mergedValues);
                    setRemoteNotice(
                         preservedFields.size
                              ? "This task changed elsewhere. Your edited fields are preserved."
                              : null,
                    );
               }
          }
          previousTaskRef.current = task;
     }, [task]);

     useEffect(() => {
          closeRef.current = onClose;
     }, [onClose]);

     useEffect(() => {
          busyRef.current = saving || deleting || deleteOpen;
     }, [deleteOpen, deleting, saving]);

     useEffect(() => {
          if (typeof document === "undefined") return;
          const previousOverflow = document.body.style.overflow;
          document.body.style.overflow = "hidden";
          titleRef.current?.focus();
          const handleKeyDown = (event: KeyboardEvent) => {
               if (event.key === "Escape" && !busyRef.current) {
                    event.preventDefault();
                    closeRef.current();
               }
          };
          document.addEventListener("keydown", handleKeyDown);
          return () => {
               document.removeEventListener("keydown", handleKeyDown);
               document.body.style.overflow = previousOverflow;
          };
     }, [task]);

     const dirty = useMemo(
          () => Boolean(task && values && JSON.stringify(values) !== JSON.stringify(fieldValue(task))),
          [task, values],
     );

     if (typeof document === "undefined") return null;

     const inputStyle = {
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-input)",
          color: "var(--text-primary)",
     };

     const updateField = <K extends keyof typeof values>(
          key: K,
          value: (typeof values)[K],
     ) => {
          const nextValues = { ...valuesRef.current, [key]: value };
          valuesRef.current = nextValues;
          setValues(nextValues);
          if (value === fieldValue(task)[key]) {
               dirtyFieldsRef.current.delete(key);
          } else {
               dirtyFieldsRef.current.add(key);
          }
          setSaveError(null);
     };

     const save = async () => {
          if (!editable || !dirty || saving || !values.title.trim()) return;
          const payload: UpdateTaskPayload = {
               title: values.title.trim(),
               description: values.description,
               status: values.status,
               priority: values.priority,
               assigneeId: values.assigneeId || null,
               dueDate: values.dueDate
                    ? new Date(`${values.dueDate}T12:00:00`).toISOString()
                    : null,
          };
          setSaving(true);
          setSaveError(null);
          try {
               const response = await taskApi.updateTask(workspaceId, task.id, payload);
               onTaskUpdated(response.task);
               if (
                    Date.parse(response.task.updatedAt) >=
                    Date.parse(latestTaskRef.current.updatedAt)
               ) {
                    savedUpdateAtRef.current = response.task.updatedAt;
                    const savedValues = fieldValue(response.task);
                    valuesRef.current = savedValues;
                    dirtyFieldsRef.current.clear();
                    setValues(savedValues);
                    setRemoteNotice(null);
               }
          } catch (error) {
               setSaveError(getErrorMessage(error, "Unable to save task changes."));
          } finally {
               setSaving(false);
          }
     };

     const removeTask = async () => {
          if (!editable || deleting) return;
          setDeleting(true);
          setDeleteError(null);
          try {
               const result = await taskApi.deleteTask(workspaceId, task.id);
               setDeleteOpen(false);
               onTaskDeleted(result.id);
          } catch (error) {
               setDeleteError(getErrorMessage(error, "Unable to delete task."));
          } finally {
               setDeleting(false);
          }
     };

     const fieldClass =
          "h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-[var(--border-focus)] disabled:cursor-not-allowed disabled:opacity-70";
     const labelClass = "mb-1.5 block text-[11px] font-medium";

     return createPortal(
          <>
               <div
                    className="fixed inset-0 z-40 bg-black/40"
                    onMouseDown={(event) => {
                         if (event.target === event.currentTarget && !busyRef.current) onClose();
                    }}
               />
               <aside
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="task-detail-title"
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                         color: "var(--text-primary)",
                    }}
                    className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l"
               >
                    <header
                         style={{ borderColor: "var(--border-hairline)" }}
                         className="flex items-start justify-between gap-4 border-b px-5 py-4"
                    >
                         <div className="min-w-0">
                              <p style={{ color: "var(--text-muted)" }} className="text-[10px]">
                                   Task details
                              </p>
                              <h2 id="task-detail-title" className="mt-1 truncate text-sm font-semibold">
                                   {task.title}
                              </h2>
                         </div>
                         <button
                              type="button"
                              onClick={onClose}
                              disabled={saving || deleting}
                              aria-label="Close task details"
                              style={{ color: "var(--text-secondary)" }}
                              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-[var(--bg-subtle)] disabled:cursor-wait disabled:opacity-50"
                         >
                              <X className="h-4 w-4" />
                         </button>
                    </header>

                    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
                         <div className="space-y-4">
                              <label className="block">
                                   <span className={labelClass}>Title</span>
                                   <input
                                        ref={titleRef}
                                        required
                                        maxLength={200}
                                        readOnly={!editable}
                                        value={values.title}
                                        onChange={(event) => updateField("title", event.target.value)}
                                        style={inputStyle}
                                        className={fieldClass}
                                   />
                              </label>
                              <label className="block">
                                   <span className={labelClass}>Description</span>
                                   {editable ? (
                                        <textarea
                                             value={values.description}
                                             maxLength={10_000}
                                             onChange={(event) =>
                                                  updateField("description", event.target.value)
                                             }
                                             rows={5}
                                             placeholder="Add context for this task"
                                             style={inputStyle}
                                             className="w-full resize-y rounded-md border px-2.5 py-2 text-xs leading-relaxed outline-none focus:border-[var(--border-focus)]"
                                        />
                                   ) : (
                                        <p
                                             style={{ color: "var(--text-secondary)" }}
                                             className="min-h-16 whitespace-pre-wrap rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs leading-relaxed"
                                        >
                                             {values.description || "No description"}
                                        </p>
                                   )}
                              </label>

                              <div className="grid gap-3 sm:grid-cols-2">
                                   <label className="block">
                                        <span className={labelClass}>Status</span>
                                        <select
                                             disabled={!editable}
                                             value={values.status}
                                             onChange={(event) =>
                                                  updateField("status", event.target.value as TaskStatus)
                                             }
                                             style={inputStyle}
                                             className={fieldClass}
                                        >
                                             {statuses.map((status) => (
                                                  <option key={status.value} value={status.value}>
                                                       {status.label}
                                                  </option>
                                             ))}
                                        </select>
                                   </label>
                                   <label className="block">
                                        <span className={labelClass}>Priority</span>
                                        <select
                                             disabled={!editable}
                                             value={values.priority}
                                             onChange={(event) =>
                                                  updateField("priority", event.target.value as TaskPriority)
                                             }
                                             style={inputStyle}
                                             className={fieldClass}
                                        >
                                             {priorities.map((priority) => (
                                                  <option key={priority} value={priority}>
                                                       {priority[0]}{priority.slice(1).toLowerCase()}
                                                  </option>
                                             ))}
                                        </select>
                                   </label>
                                   <label className="block">
                                        <span className={labelClass}>Assignee</span>
                                        <select
                                             disabled={!editable}
                                             value={values.assigneeId}
                                             onChange={(event) =>
                                                  updateField("assigneeId", event.target.value)
                                             }
                                             style={inputStyle}
                                             className={fieldClass}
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
                                        <span className={labelClass}>Due date</span>
                                        <span className="flex gap-1.5">
                                             <input
                                                  type="date"
                                                  disabled={!editable}
                                                  value={values.dueDate}
                                                  onChange={(event) =>
                                                       updateField("dueDate", event.target.value)
                                                  }
                                                  style={inputStyle}
                                                  className={`${fieldClass} min-w-0 flex-1 font-mono tabular-nums`}
                                             />
                                             {editable && values.dueDate && (
                                                  <button
                                                       type="button"
                                                       onClick={() => updateField("dueDate", "")}
                                                       aria-label="Clear due date"
                                                       title="Clear due date"
                                                       style={{
                                                            borderColor: "var(--border-hairline)",
                                                            color: "var(--text-muted)",
                                                       }}
                                                       className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border hover:bg-[var(--bg-subtle)]"
                                                  >
                                                       <X className="h-3 w-3" />
                                                  </button>
                                             )}
                                        </span>
                                   </label>
                              </div>

                              <section
                                   aria-labelledby="task-metadata-heading"
                                   style={{ borderColor: "var(--border-hairline)" }}
                                   className="border-t pt-4"
                              >
                                   <h3
                                        id="task-metadata-heading"
                                        style={{ color: "var(--text-muted)" }}
                                        className="text-[10px] font-semibold uppercase tracking-wide"
                                   >
                                        Details
                                   </h3>
                                   <dl className="mt-3 space-y-3 text-[11px]">
                                        {task.linkedDocId && (
                                             <div>
                                                  <dt style={{ color: "var(--text-muted)" }}>
                                                       Linked document
                                                  </dt>
                                                  <dd className="mt-1">
                                                       {task.linkedDoc ? (
                                                            <Link
                                                                 href={`/w/${encodeURIComponent(workspaceSlug)}/docs/${encodeURIComponent(task.linkedDocId)}`}
                                                                 onClick={onClose}
                                                                 style={{ color: "var(--text-secondary)" }}
                                                                 className="inline-flex max-w-full items-center gap-1 underline underline-offset-2 hover:text-[var(--text-primary)]"
                                                            >
                                                                 <span className="truncate">
                                                                      {task.linkedDoc.title}
                                                                 </span>
                                                                 <ArrowUpRight className="h-3 w-3 shrink-0" />
                                                            </Link>
                                                       ) : (
                                                            <span style={{ color: "var(--text-secondary)" }}>
                                                                 Document unavailable
                                                            </span>
                                                       )}
                                                  </dd>
                                             </div>
                                        )}
                                        <div>
                                             <dt style={{ color: "var(--text-muted)" }}>Created by</dt>
                                             <dd
                                                  title={task.createdBy.email}
                                                  className="mt-1 truncate"
                                             >
                                                  {task.createdBy.name}
                                             </dd>
                                             <dd
                                                  style={{ color: "var(--text-muted)" }}
                                                  className="mt-0.5 font-mono text-[10px] tabular-nums"
                                             >
                                                  {formatMetadataDate(task.createdAt)}
                                             </dd>
                                        </div>
                                        <div>
                                             <dt style={{ color: "var(--text-muted)" }}>Last updated</dt>
                                             <dd
                                                  style={{ color: "var(--text-secondary)" }}
                                                  className="mt-1 font-mono text-[10px] tabular-nums"
                                             >
                                                  {formatMetadataDate(task.updatedAt)}
                                             </dd>
                                        </div>
                                   </dl>
                              </section>
                         </div>
                    </div>

                    <footer
                         style={{ borderColor: "var(--border-hairline)" }}
                         className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4"
                    >
                         {editable ? (
                              <>
                                   <button
                                        type="button"
                                        onClick={() => {
                                             setDeleteError(null);
                                             setDeleteOpen(true);
                                        }}
                                        disabled={saving || deleting}
                                        style={{ color: "var(--danger-text)" }}
                                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded px-2 text-[11px] font-medium hover:bg-[var(--danger-bg)] disabled:cursor-not-allowed disabled:opacity-50"
                                   >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Delete task
                                   </button>
                                   <div className="flex items-center gap-2">
                                        {saveError && (
                                             <span
                                                  role="alert"
                                                  style={{ color: "var(--danger-text)" }}
                                                  className="max-w-40 text-[10px]"
                                             >
                                                  {saveError}
                                             </span>
                                        )}
                                        {remoteNotice && (
                                             <div
                                                  role="status"
                                                  style={{
                                                       backgroundColor: "var(--bg-subtle)",
                                                       color: "var(--text-secondary)",
                                                  }}
                                                  className="rounded-md px-2.5 py-2 text-[10px]"
                                             >
                                                  {remoteNotice}
                                             </div>
                                        )}
                                        <button
                                             type="button"
                                             onClick={onClose}
                                             disabled={saving}
                                             style={{
                                                  borderColor: "var(--border-hairline)",
                                                  color: "var(--text-secondary)",
                                             }}
                                             className="h-8 cursor-pointer rounded-md border px-3 text-[11px] disabled:opacity-50"
                                        >
                                             Close
                                        </button>
                                        <button
                                             type="button"
                                             onClick={() => void save()}
                                             disabled={!dirty || !values.title.trim() || saving}
                                             style={{
                                                  backgroundColor: "var(--cta-bg)",
                                                  color: "var(--cta-fg)",
                                             }}
                                             className="inline-flex h-8 min-w-28 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-[11px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                             {saving ? (
                                                  <LoaderCircle className="h-3 w-3 animate-spin" />
                                             ) : (
                                                  <Check className="h-3 w-3" />
                                             )}
                                             {saving ? "Saving..." : "Save changes"}
                                        </button>
                                   </div>
                              </>
                         ) : (
                              <div className="ml-auto flex items-center gap-2">
                                   <CircleAlert
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5"
                                        style={{ color: "var(--text-muted)" }}
                                   />
                                   <span style={{ color: "var(--text-muted)" }} className="text-[10px]">
                                        View only
                                   </span>
                                   <button
                                        type="button"
                                        onClick={onClose}
                                        style={{
                                             borderColor: "var(--border-hairline)",
                                             color: "var(--text-secondary)",
                                        }}
                                        className="ml-2 h-8 cursor-pointer rounded-md border px-3 text-[11px]"
                                   >
                                        Close
                                   </button>
                              </div>
                         )}
                    </footer>
               </aside>
               <TaskDeleteModal
                    open={deleteOpen}
                    task={task}
                    deleting={deleting}
                    error={deleteError}
                    onCancel={() => {
                         if (!deleting) setDeleteOpen(false);
                    }}
                    onConfirm={() => void removeTask()}
               />
          </>,
          document.body,
     );
}
