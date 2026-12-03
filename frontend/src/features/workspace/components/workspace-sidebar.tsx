"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
     LayoutGrid,
     Users,
     Settings,
     LogOut,
     FileText,
     CheckSquare,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { BrandLogo } from "@/features/landing/components/brand-logo";
import { ThemeToggle } from "@/shared/theme/theme-toggle";
import { useWorkspace } from "../hooks/use-workspace";
import { WorkspaceSwitcher } from "./workspace-switcher";

interface WorkspaceSidebarProps {
     slug: string;
     onOpenCreate: () => void;
     onOpenJoinCode: () => void;
}

export function WorkspaceSidebar({
     slug,
     onOpenCreate,
     onOpenJoinCode,
}: WorkspaceSidebarProps) {
     const pathname = usePathname();
     const { user, logout } = useAuth();
     const { currentWorkspace } = useWorkspace();

     const navItems = [
          {
               label: "Overview",
               href: `/w/${slug}`,
               icon: LayoutGrid,
               active: pathname === `/w/${slug}`,
          },
          {
               label: "Members",
               href: `/w/${slug}/members`,
               icon: Users,
               active: pathname.startsWith(`/w/${slug}/members`),
          },
          {
               label: "Docs",
               href: `/w/${slug}/docs`,
               icon: FileText,
               active: pathname.startsWith(`/w/${slug}/docs`),
          },
          {
               label: "Tasks",
               href: `/w/${slug}/tasks`,
               icon: CheckSquare,
               active: pathname.startsWith(`/w/${slug}/tasks`),
          },
          {
               label: "Settings",
               href: `/w/${slug}/settings`,
               icon: Settings,
               active: pathname.startsWith(`/w/${slug}/settings`),
          },
     ];

     return (
          <aside
               style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-hairline)",
               }}
               className="flex w-full shrink-0 flex-col justify-between border-b md:sticky md:top-0 md:h-screen md:min-h-screen md:w-64 md:border-b-0 md:border-r"
          >
               <div className="p-4">
                    <div className="mb-5 flex items-center justify-between px-1">
                         <Link
                              href="/dashboard"
                              aria-label="Karyashala dashboard"
                              className="flex shrink-0 items-center"
                         >
                              <BrandLogo />
                         </Link>
                         <ThemeToggle />
                    </div>

                    {/* Workspace Switcher */}
                    <WorkspaceSwitcher
                         onOpenCreate={onOpenCreate}
                         onOpenJoinCode={onOpenJoinCode}
                    />

                    {/* Workspace Navigation */}
                    <nav aria-label="Workspace navigation" className="mt-6 space-y-1">
                         <p
                              style={{ color: "var(--text-muted)" }}
                              className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                         >
                              Workspace
                         </p>
                         {navItems.map((item) => {
                              const Icon = item.icon;
                              return (
                                   <Link
                                        key={item.href}
                                        href={item.href}
                                        style={{
                                             backgroundColor: item.active
                                                  ? "var(--cta-bg)"
                                                  : "transparent",
                                             color: item.active
                                                  ? "var(--cta-fg)"
                                                  : "var(--text-secondary)",
                                        }}
                                        className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                                   >
                                        <Icon
                                             className={`h-4 w-4 shrink-0 ${
                                                  item.active
                                                       ? ""
                                                       : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
                                             }`}
                                        />
                                        <span>{item.label}</span>
                                   </Link>
                              );
                         })}
                    </nav>

                    {currentWorkspace?.description && (
                         <div
                              style={{
                                   backgroundColor: "var(--bg-subtle)",
                                   borderColor: "var(--border-hairline)",
                              }}
                              className="mt-6 hidden rounded-lg border p-3 md:block"
                         >
                              <p
                                   style={{ color: "var(--text-muted)" }}
                                   className="text-[10px] font-medium uppercase tracking-wider"
                              >
                                   About
                              </p>
                              <p
                                   style={{ color: "var(--text-secondary)" }}
                                   className="mt-1 line-clamp-3 text-xs leading-relaxed"
                              >
                                   {currentWorkspace.description}
                              </p>
                         </div>
                    )}
               </div>

               {/* User Footer */}
               <div
                    style={{ borderColor: "var(--border-hairline)" }}
                    className="flex items-center justify-between gap-3 border-t p-4"
               >
                    <div className="flex min-w-0 items-center gap-3">
                         <span
                              style={{
                                   backgroundColor: "var(--bg-subtle)",
                                   color: "var(--text-secondary)",
                              }}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                              aria-hidden="true"
                         >
                              {user?.name?.trim().charAt(0).toUpperCase() || "U"}
                         </span>
                         <div className="min-w-0">
                              <p className="truncate text-xs font-medium">{user?.name}</p>
                              <p
                                   style={{ color: "var(--text-muted)" }}
                                   className="truncate text-[11px]"
                              >
                                   {user?.email}
                              </p>
                         </div>
                    </div>

                    <button
                         type="button"
                         onClick={logout}
                         title="Sign out"
                         aria-label="Sign out"
                         style={{
                              backgroundColor: "var(--bg-subtle)",
                              borderColor: "var(--border-hairline)",
                              color: "var(--text-secondary)",
                         }}
                         className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-opacity hover:opacity-90"
                    >
                         <LogOut className="h-3.5 w-3.5" />
                    </button>
               </div>
          </aside>
     );
}