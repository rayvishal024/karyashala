"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { TaskItem } from "../types/task.types";

export function TaskDeleteModal({
     open,
     task,
     deleting,
     error,
     onCancel,
     onConfirm,
}: {
     open: boolean;
     task: TaskItem;
     deleting: boolean;
     error: string | null;
     onCancel: () => void;
     onConfirm: () => void;
}) {
     const cancelRef = useRef<HTMLButtonElement>(null);
     const cancelActionRef = useRef(onCancel);
     const deletingRef = useRef(deleting);

     useEffect(() => {
          cancelActionRef.current = onCancel;
          deletingRef.current = deleting;
     }, [deleting, onCancel]);

     useEffect(() => {
          if (!open) return;
          const previousOverflow = document.body.style.overflow;
          const previousFocus = document.activeElement;
          document.body.style.overflow = "hidden";
          cancelRef.current?.focus();
          const onKeyDown = (event: KeyboardEvent) => {
               if (event.key === "Escape" && !deletingRef.current) {
                    event.preventDefault();
                    cancelActionRef.current();
               }
          };
          document.addEventListener("keydown", onKeyDown);
          return () => {
               document.removeEventListener("keydown", onKeyDown);
               document.body.style.overflow = previousOverflow;
               if (previousFocus instanceof HTMLElement) previousFocus.focus();
          };
     }, [open]);

     if (!open || typeof document === "undefined") return null;

     return createPortal(
          <div
               className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
               onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !deletingRef.current) {
                         cancelActionRef.current();
                    }
               }}
          >
               <section
                    role="alertdialog"
                    aria-modal="true"
                    aria-labelledby="task-delete-title"
                    aria-describedby="task-delete-description"
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                         color: "var(--text-primary)",
                    }}
                    className="w-full max-w-md rounded-lg border p-5"
               >
                    <h2 id="task-delete-title" className="text-sm font-semibold tracking-tight">
                         Delete task?
                    </h2>
                    <p
                         id="task-delete-description"
                         style={{ color: "var(--text-secondary)" }}
                         className="mt-2 text-xs leading-relaxed"
                    >
                         Delete{" "}
                         <span className="font-medium text-[var(--text-primary)]">
                              &ldquo;{task.title}&rdquo;
                         </span>
                         ? This action cannot be undone.
                    </p>
                    {error && (
                         <p role="alert" style={{ color: "var(--danger-text)" }} className="mt-3 text-xs">
                              {error}
                         </p>
                    )}
                    <div className="mt-6 flex justify-end gap-2">
                         <button
                              ref={cancelRef}
                              type="button"
                              onClick={onCancel}
                              disabled={deleting}
                              style={{
                                   borderColor: "var(--border-hairline)",
                                   color: "var(--text-secondary)",
                              }}
                              className="h-8 cursor-pointer rounded-md border px-3 text-xs font-medium hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-50"
                         >
                              Cancel
                         </button>
                         <button
                              type="button"
                              onClick={onConfirm}
                              disabled={deleting}
                              style={{
                                   backgroundColor: "var(--danger-text)",
                                   color: "var(--bg-canvas)",
                              }}
                              className="h-8 cursor-pointer rounded-md px-3 text-xs font-medium hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                         >
                              {deleting ? "Deleting..." : "Delete task"}
                         </button>
                    </div>
               </section>
          </div>,
          document.body,
     );
}
