"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
     ArrowUpRight,
     BriefcaseBusiness,
     Clock3,
     KeyRound,
     Plus,
     Users,
} from "lucide-react";
import { AuthGuard, useAuth } from "@/features/auth";
import {
     CreateWorkspaceModal,
     JoinByCodeModal,
     WorkspaceEmptyState,
     WorkspaceProvider,
     useWorkspace,
} from "@/features/workspace";
import { ThemeToggle } from "@/shared/theme/theme-toggle";
import { BrandLogo } from "@/features/landing/components/brand-logo";

function DashboardResolver() {
     const router = useRouter();
     const { user, logout } = useAuth();
     const {
          workspaces,
          isLoadingList,
          error,
          refreshWorkspaces,
     } = useWorkspace();

     const [createOpen, setCreateOpen] = useState(false);
     const [joinOpen, setJoinOpen] = useState(false);

     useEffect(() => {
          let redirect: string | null;
          try {
               redirect = window.sessionStorage.getItem("post_auth_redirect");
               window.sessionStorage.removeItem("post_auth_redirect");
          } catch {
               return;
          }

          if (
               redirect &&
               redirect.startsWith("/") &&
               !redirect.startsWith("//") &&
               !redirect.includes("\\") &&
               !/[\u0000-\u001f\u007f]/.test(redirect)
          ) {
               router.replace(redirect);
          }
     }, [router]);

     const knownMemberCounts = workspaces.every(
          (workspace) => typeof workspace.memberCount === "number",
     );
     const memberCount = knownMemberCounts
          ? workspaces.reduce(
                 (total, workspace) => total + (workspace.memberCount ?? 0),
                 0,
            )
          : null;
     const ownedWorkspaceCount = workspaces.filter(
          (workspace) => workspace.role === "OWNER",
     ).length;

     return (
          <div
               style={{
                    backgroundColor: "var(--bg-canvas)",
                    color: "var(--text-primary)",
               }}
               className="min-h-screen"
          >
               <header
                    style={{
                         backgroundColor: "var(--bg-surface)",
                         borderColor: "var(--border-hairline)",
                    }}
                    className="sticky top-0 z-30 border-b px-4 py-3.5 sm:px-6"
               >
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
                         <Link
                              href="/dashboard"
                              aria-label="Karyashala dashboard"
                              className="flex shrink-0 items-center"
                         >
                              <BrandLogo />
                         </Link>

                         <div className="flex items-center gap-2">
                              <button
                                   type="button"
                                   onClick={() => setJoinOpen(true)}
                                   style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        borderColor: "var(--border-input)",
                                        color: "var(--text-primary)",
                                   }}
                                   className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium sm:inline-flex"
                              >
                                   <KeyRound className="h-3.5 w-3.5" />
                                   <span>Join code</span>
                              </button>

                              <button
                                   type="button"
                                   onClick={() => setCreateOpen(true)}
                                   style={{
                                        backgroundColor: "var(--cta-bg)",
                                        color: "var(--cta-fg)",
                                   }}
                                   className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium sm:inline-flex"
                              >
                                   <Plus className="h-3.5 w-3.5" />
                                   <span>Create workspace</span>
                              </button>

                              <ThemeToggle />

                              <button
                                   type="button"
                                   onClick={logout}
                                   style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        borderColor: "var(--border-input)",
                                        color: "var(--text-secondary)",
                                   }}
                                   className="h-8 cursor-pointer rounded-md border px-3 text-xs font-medium"
                              >
                                   Sign out
                              </button>
                         </div>
                    </div>
               </header>

               <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                         <div>
                              <p
                                   style={{ color: "var(--text-muted)" }}
                                   className="text-xs font-medium uppercase tracking-[0.14em]"
                              >
                                   Your overview
                              </p>
                              <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                                   Welcome{user?.name ? `, ${user.name}` : " back"}
                              </h1>
                              <p
                                   style={{ color: "var(--text-secondary)" }}
                                   className="mt-2 max-w-xl text-sm leading-relaxed"
                              >
                                   Pick up where your team left off or open one of your
                                   workspaces.
                              </p>
                         </div>

                         <div className="flex items-center gap-2 sm:hidden">
                              <button
                                   type="button"
                                   onClick={() => setJoinOpen(true)}
                                   style={{
                                        backgroundColor: "var(--bg-surface)",
                                        borderColor: "var(--border-input)",
                                        color: "var(--text-primary)",
                                   }}
                                   className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium"
                              >
                                   <KeyRound className="h-3.5 w-3.5" />
                                   <span>Join</span>
                              </button>
                              <button
                                   type="button"
                                   onClick={() => setCreateOpen(true)}
                                   style={{
                                        backgroundColor: "var(--cta-bg)",
                                        color: "var(--cta-fg)",
                                   }}
                                   className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium"
                              >
                                   <Plus className="h-3.5 w-3.5" />
                                   <span>Create</span>
                              </button>
                         </div>
                    </div>

                    {error && (
                         <div
                              role="alert"
                              style={{
                                   backgroundColor: "var(--bg-surface)",
                                   borderColor: "var(--border-hairline)",
                                   color: "var(--text-secondary)",
                              }}
                              className="mt-6 flex flex-col gap-3 rounded-lg border p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
                         >
                              <p>{error}</p>
                              <button
                                   type="button"
                                   onClick={() => void refreshWorkspaces()}
                                   style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        borderColor: "var(--border-input)",
                                        color: "var(--text-primary)",
                                   }}
                                   className="h-8 shrink-0 cursor-pointer rounded-md border px-3 text-xs font-medium"
                              >
                                   Try again
                              </button>
                         </div>
                    )}

                    {isLoadingList ? (
                         <div className="mt-8 space-y-6" aria-label="Loading dashboard">
                              <div className="grid gap-4 sm:grid-cols-3">
                                   {[1, 2, 3].map((item) => (
                                        <div
                                             key={item}
                                             style={{
                                                  backgroundColor: "var(--bg-surface)",
                                                  borderColor: "var(--border-hairline)",
                                             }}
                                             className="h-28 animate-pulse rounded-xl border"
                                        />
                                   ))}
                              </div>
                              <div
                                   style={{
                                        backgroundColor: "var(--bg-surface)",
                                        borderColor: "var(--border-hairline)",
                                   }}
                                   className="h-48 animate-pulse rounded-xl border"
                              />
                         </div>
                    ) : workspaces.length === 0 ? (
                         <WorkspaceEmptyState
                              onCreateClick={() => setCreateOpen(true)}
                              onJoinClick={() => setJoinOpen(true)}
                         />
                    ) : (
                         <div className="mt-8 space-y-8">
                              <section
                                   aria-label="Workspace analytics"
                                   className="grid gap-4 sm:grid-cols-3"
                              >
                                   <div
                                        style={{
                                             backgroundColor: "var(--bg-surface)",
                                             borderColor: "var(--border-hairline)",
                                        }}
                                        className="rounded-xl border p-5"
                                   >
                                        <div className="flex items-center justify-between">
                                             <p
                                                  style={{ color: "var(--text-secondary)" }}
                                                  className="text-xs font-medium"
                                             >
                                                  Workspaces
                                             </p>
                                             <BriefcaseBusiness
                                                  style={{ color: "var(--text-muted)" }}
                                                  className="h-4 w-4"
                                             />
                                        </div>
                                        <p className="mt-3 text-2xl font-semibold tracking-tight">
                                             {workspaces.length}
                                        </p>
                                        <p
                                             style={{ color: "var(--text-muted)" }}
                                             className="mt-1 text-xs"
                                        >
                                             Available to you
                                        </p>
                                   </div>

                                   <div
                                        style={{
                                             backgroundColor: "var(--bg-surface)",
                                             borderColor: "var(--border-hairline)",
                                        }}
                                        className="rounded-xl border p-5"
                                   >
                                        <div className="flex items-center justify-between">
                                             <p
                                                  style={{ color: "var(--text-secondary)" }}
                                                  className="text-xs font-medium"
                                             >
                                                  Team memberships
                                             </p>
                                             <Users
                                                  style={{ color: "var(--text-muted)" }}
                                                  className="h-4 w-4"
                                             />
                                        </div>
                                        <p className="mt-3 text-2xl font-semibold tracking-tight">
                                             {memberCount ?? "—"}
                                        </p>
                                        <p
                                             style={{ color: "var(--text-muted)" }}
                                             className="mt-1 text-xs"
                                        >
                                             {memberCount === null
                                                  ? "Member totals unavailable"
                                                  : "Across your workspaces"}
                                        </p>
                                   </div>

                                   <div
                                        style={{
                                             backgroundColor: "var(--bg-surface)",
                                             borderColor: "var(--border-hairline)",
                                        }}
                                        className="rounded-xl border p-5"
                                   >
                                        <div className="flex items-center justify-between">
                                             <p
                                                  style={{ color: "var(--text-secondary)" }}
                                                  className="text-xs font-medium"
                                             >
                                                  Owned by you
                                             </p>
                                             <BriefcaseBusiness
                                                  style={{ color: "var(--text-muted)" }}
                                                  className="h-4 w-4"
                                             />
                                        </div>
                                        <p className="mt-3 text-2xl font-semibold tracking-tight">
                                             {ownedWorkspaceCount}
                                        </p>
                                        <p
                                             style={{ color: "var(--text-muted)" }}
                                             className="mt-1 text-xs"
                                        >
                                             {ownedWorkspaceCount === 1
                                                  ? "Workspace"
                                                  : "Workspaces"}
                                        </p>
                                   </div>
                              </section>

                              <section aria-labelledby="workspaces-heading">
                                   <div className="mb-4 flex items-end justify-between gap-4">
                                        <div>
                                             <h2
                                                  id="workspaces-heading"
                                                  className="text-base font-semibold tracking-tight"
                                             >
                                                  Your workspaces
                                             </h2>
                                             <p
                                                  style={{ color: "var(--text-muted)" }}
                                                  className="mt-1 text-xs"
                                             >
                                                  Open a workspace to continue working.
                                             </p>
                                        </div>
                                        <span
                                             style={{ color: "var(--text-muted)" }}
                                             className="hidden text-xs sm:inline"
                                        >
                                             {workspaces.length}{" "}
                                             {workspaces.length === 1
                                                  ? "workspace"
                                                  : "workspaces"}
                                        </span>
                                   </div>

                                   <div className="grid gap-4 md:grid-cols-2">
                                        {workspaces.map((workspace) => (
                                             <Link
                                                  key={workspace.id}
                                                  href={`/w/${workspace.slug}`}
                                                  style={{
                                                       backgroundColor: "var(--bg-surface)",
                                                       borderColor: "var(--border-hairline)",
                                                  }}
                                                  className="group rounded-xl border p-5 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-[var(--border-input)]"
                                             >
                                                  <div className="flex items-start justify-between gap-4">
                                                       <div className="min-w-0">
                                                            <h3 className="truncate text-sm font-semibold">
                                                                 {workspace.name}
                                                            </h3>
                                                            <p
                                                                 style={{
                                                                      color: "var(--text-muted)",
                                                                 }}
                                                                 className="mt-1 text-xs"
                                                            >
                                                                 /{workspace.slug}
                                                            </p>
                                                       </div>
                                                       <span
                                                            style={{
                                                                 backgroundColor: "var(--bg-subtle)",
                                                                 color: "var(--text-secondary)",
                                                            }}
                                                            className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium"
                                                       >
                                                            {workspace.role}
                                                       </span>
                                                  </div>

                                                  <p
                                                       style={{ color: "var(--text-secondary)" }}
                                                       className="mt-4 line-clamp-2 min-h-10 text-xs leading-relaxed"
                                                  >
                                                       {workspace.description ||
                                                            "A shared space for your team's work."}
                                                  </p>

                                                  <div
                                                       style={{
                                                            borderColor: "var(--border-hairline)",
                                                       }}
                                                       className="mt-5 flex items-center justify-between border-t pt-4"
                                                  >
                                                       <span
                                                            style={{ color: "var(--text-muted)" }}
                                                            className="inline-flex items-center gap-1.5 text-[11px]"
                                                       >
                                                            <Users className="h-3.5 w-3.5" />
                                                            {typeof workspace.memberCount === "number"
                                                                 ? `${workspace.memberCount} ${
                                                                        workspace.memberCount === 1
                                                                             ? "member"
                                                                             : "members"
                                                                   }`
                                                                 : "Team"}
                                                       </span>
                                                       <span
                                                            style={{ color: "var(--text-muted)" }}
                                                            className="inline-flex items-center gap-1.5 text-[11px]"
                                                       >
                                                            <Clock3 className="h-3.5 w-3.5" />
                                                            {Number.isNaN(
                                                                 Date.parse(workspace.updatedAt),
                                                            )
                                                                 ? "Recently updated"
                                                                 : `Updated ${new Date(
                                                                        workspace.updatedAt,
                                                                   ).toLocaleDateString()}`}
                                                       </span>
                                                       <ArrowUpRight
                                                            aria-hidden="true"
                                                            style={{ color: "var(--text-secondary)" }}
                                                            className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                                       />
                                                  </div>
                                             </Link>
                                        ))}
                                   </div>
                              </section>
                         </div>
                    )}
               </main>

               <CreateWorkspaceModal
                    open={createOpen}
                    onClose={() => setCreateOpen(false)}
               />
               <JoinByCodeModal open={joinOpen} onClose={() => setJoinOpen(false)} />
          </div>
     );
}

export default function DashboardPage() {
     return (
          <AuthGuard>
               <WorkspaceProvider>
                    <DashboardResolver />
               </WorkspaceProvider>
          </AuthGuard>
     );
}