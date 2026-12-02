"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Circle,
  Database,
  FileText,
  Link2,
  LockKeyhole,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Radio,
  ShieldCheck,
  Users,
  Workflow,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { ThemeToggle } from "@/shared/theme/theme-toggle";

type PreviewTab = "docs" | "board" | "link";

const previewTabs: { id: PreviewTab; label: string }[] = [
  { id: "docs", label: "Live docs" },
  { id: "board", label: "Live Kanban" },
  { id: "link", label: "Docs ↔ tasks" },
];

const capabilities = [
  {
    icon: FileText,
    title: "CRDT multiplayer docs",
    description:
      "Edit together without overwriting each other. Yjs keeps changes in sync, with live cursors, room presence, and threaded comments in the document.",
  },
  {
    icon: Workflow,
    title: "Real-time Kanban boards",
    description:
      "Move work through clear task columns, see updates across windows, and open a task drawer for the details without losing your place.",
  },
  {
    icon: Link2,
    title: "Docs connected to tasks",
    description:
      "Turn a selected document block into a linked task. Follow the connection from the task back to the source document.",
  },
  {
    icon: ShieldCheck,
    title: "Workspace roles that hold",
    description:
      "Keep work isolated by workspace. OWNER, EDITOR, and VIEWER permissions apply to REST mutations and collaboration rooms.",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Create a workspace",
    description: "Set up an isolated home for a team, project, or working group.",
  },
  {
    number: "02",
    title: "Write things down together",
    description:
      "Draft specs, notes, and decisions with live cursors and threaded comments.",
  },
  {
    number: "03",
    title: "Track the next action",
    description:
      "Connect action items to board tasks and follow progress as it changes.",
  },
];

const architecture = [
  {
    icon: Database,
    title: "PostgreSQL",
    detail: "Persistent source of truth",
  },
  {
    icon: Radio,
    title: "Redis Pub/Sub",
    detail: "Low-latency event fan-out",
  },
  {
    icon: Users,
    title: "WebSocket rooms",
    detail: "Workspace-scoped collaboration",
  },
  {
    icon: LockKeyhole,
    title: "Role checks",
    detail: "Mutations enforced by membership",
  },
];

function BrandLogo({ footer = false }: { footer?: boolean }) {
  const heightClass = footer ? "h-6" : "h-8";

  return (
    <>
      <Image
        src="/brand/karyashala-logo-light.svg"
        alt="Karyashala"
        width={1003}
        height={180}
        priority={!footer}
        className={`${heightClass} w-auto dark:hidden`}
      />
      <Image
        src="/brand/karyashala-logo-dark.svg"
        alt="Karyashala"
        width={1003}
        height={180}
        priority={!footer}
        className={`hidden ${heightClass} w-auto dark:block`}
      />
    </>
  );
}

function ProductPreview({ activeTab }: { activeTab: PreviewTab }) {
  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{
        backgroundColor: "var(--bg-canvas)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold"
            style={{ backgroundColor: "var(--bg-subtle)" }}
          >
            N
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">Northstar workspace</p>
            <p className="mt-0.5 truncate text-[10px]" style={{ color: "var(--text-muted)" }}>
              Product team
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center -space-x-1.5 sm:flex" aria-label="3 collaborators online">
            {[
              { initials: "AM", color: "var(--accent-warm)" },
              { initials: "JL", color: "var(--success-text)" },
              { initials: "You", color: "var(--text-muted)" },
            ].map((person) => (
              <span
                key={person.initials}
                className="flex h-6 min-w-6 items-center justify-center rounded-full border px-1 text-[8px] font-semibold"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--bg-surface)",
                  color: person.color,
                }}
              >
                {person.initials}
              </span>
            ))}
          </div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[9px] font-medium"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
              color: "var(--text-secondary)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--success-text)" }} />
            Live
          </span>
        </div>
      </div>

      <div className="min-h-[322px] p-3 sm:min-h-[348px] sm:p-5">
        {activeTab === "docs" && <DocumentPreview />}
        {activeTab === "board" && <BoardPreview />}
        {activeTab === "link" && <LinkedTaskPreview />}
      </div>
    </div>
  );
}

function DocumentPreview() {
  return (
    <div
      className="mx-auto max-w-[650px] rounded-lg border p-4 sm:p-7"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="mb-5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
          <FileText className="h-3 w-3" />
          Documents / Release planning
        </span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[10px] font-medium"
          style={{
            borderColor: "var(--border-hairline)",
            color: "var(--text-secondary)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <MessageSquare className="h-3 w-3" />
          2 comments
        </button>
      </div>
      <h3 className="text-lg font-semibold tracking-tight sm:text-xl">Release planning</h3>
      <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
        Updated just now · Shared with the product team
      </p>
      <div className="mt-6 space-y-3.5 text-xs leading-relaxed sm:mt-7">
        <p style={{ color: "var(--text-secondary)" }}>
          We&apos;ll keep the first release focused on a clear path from a team
          decision to owned, trackable work.
        </p>
        <h4 className="pt-1 text-[13px] font-semibold">For this iteration</h4>
        <ul className="space-y-2.5" style={{ color: "var(--text-secondary)" }}>
          <li className="flex gap-2.5">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--success-text)" }} />
            Keep the workspace setup simple
          </li>
          <li className="relative flex gap-2.5">
            <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
            Add an invitation flow for new editors
            <span
              className="absolute -top-5 left-[8.8rem] rounded-sm px-1.5 py-0.5 text-[8px] font-medium text-white sm:left-[10.2rem]"
              style={{ backgroundColor: "var(--accent-warm)" }}
            >
              Maya
            </span>
          </li>
          <li className="flex gap-2.5">
            <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
            Make task ownership visible at a glance
          </li>
        </ul>
      </div>
      <div
        className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <span className="text-[9px]" style={{ color: "var(--text-muted)" }}>
          Select an action item to track it on the board
        </span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[10px] font-medium"
          style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-primary)" }}
        >
          <Plus className="h-3 w-3" />
          Create linked task
        </button>
      </div>
    </div>
  );
}

const boardColumns = [
  {
    title: "To Do",
    tasks: [
      { title: "Confirm launch checklist", tag: "Product", priority: "Medium" },
      { title: "Review invite copy", tag: "Design", priority: "Low" },
    ],
  },
  {
    title: "In Progress",
    tasks: [{ title: "Build editor presence", tag: "Engineering", priority: "High" }],
  },
  {
    title: "In Review",
    tasks: [{ title: "Workspace role checks", tag: "Engineering", priority: "High" }],
  },
  {
    title: "Done",
    tasks: [{ title: "Outline release scope", tag: "Product", priority: "Low" }],
  },
];

function BoardPreview() {
  return (
    <div
      className="h-full rounded-lg border p-3 sm:p-4"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold">Release tasks</h3>
          <p className="mt-1 text-[9px]" style={{ color: "var(--text-muted)" }}>
            5 tasks · Updated across this workspace
          </p>
        </div>
        <button
          type="button"
          aria-label="Board options"
          className="rounded-md p-1.5"
          style={{ color: "var(--text-muted)" }}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {boardColumns.map((column) => (
          <div
            key={column.title}
            className="min-h-[202px] rounded-md border p-2"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="mb-2.5 flex items-center justify-between gap-1">
              <span className="text-[9px] font-medium">{column.title}</span>
              <span className="text-[9px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                {column.tasks.length}
              </span>
            </div>
            <div className="space-y-2">
              {column.tasks.map((task) => (
                <article
                  key={task.title}
                  className="rounded-md border p-2"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <p className="text-[9px] font-medium leading-relaxed">{task.title}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span
                      className="rounded px-1.5 py-0.5 text-[8px]"
                      style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-secondary)" }}
                    >
                      <Link2 className="mr-0.5 inline h-2.5 w-2.5" />
                      Doc
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[8px]"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        color: task.priority === "High" ? "var(--accent-warm)" : "var(--text-muted)",
                      }}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <p className="mt-2 text-[8px]" style={{ color: "var(--text-muted)" }}>
                    {task.tag}
                  </p>
                </article>
              ))}
            </div>
            <button
              type="button"
              className="mt-2 flex w-full items-center gap-1 rounded px-1 py-1 text-[8px]"
              style={{ color: "var(--text-muted)" }}
            >
              <Plus className="h-2.5 w-2.5" />
              Add task
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function LinkedTaskPreview() {
  return (
    <div className="mx-auto grid max-w-[760px] items-center gap-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
      <section
        className="rounded-lg border p-4 sm:p-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <p className="mb-4 flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
          <FileText className="h-3 w-3" />
          Release planning
        </p>
        <h3 className="text-sm font-semibold">Action items</h3>
        <p className="mt-3 rounded-md border-l-2 px-3 py-2.5 text-xs leading-relaxed"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--accent-warm)",
            color: "var(--text-primary)",
          }}
        >
          Add an invitation flow for new editors
        </p>
        <p className="mt-3 text-[9px]" style={{ color: "var(--text-muted)" }}>
          Selected block · Linked to a workspace task
        </p>
      </section>
      <div className="flex items-center justify-center py-1 sm:px-1">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
            color: "var(--text-secondary)",
          }}
          aria-label="Linked document and task"
        >
          <Link2 className="h-3.5 w-3.5" />
        </span>
      </div>
      <section
        className="rounded-lg border p-4 sm:p-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
            <Workflow className="h-3 w-3" />
            Release tasks
          </p>
          <span
            className="rounded border px-1.5 py-0.5 text-[8px] font-medium"
            style={{ borderColor: "var(--border-hairline)", color: "var(--text-secondary)" }}
          >
            In Progress
          </span>
        </div>
        <h3 className="text-sm font-semibold">Add editor invitations</h3>
        <p className="mt-2 text-[10px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Create a clear invitation flow for teammates joining this workspace.
        </p>
        <div
          className="mt-4 flex items-center justify-between border-t pt-3"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <span className="inline-flex items-center gap-1.5 text-[9px]" style={{ color: "var(--text-muted)" }}>
            <Link2 className="h-3 w-3" />
            Release planning
          </span>
          <ArrowUpRight className="h-3 w-3" style={{ color: "var(--text-muted)" }} />
        </div>
      </section>
    </div>
  );
}

export function LandingPage() {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<PreviewTab>("docs");
  const isAuthenticated = !isLoading && Boolean(user);
  const workspaceHref = isAuthenticated
    ? "/dashboard"
    : "/register?redirect=%2Fdashboard";

  return (
    <div className="landing-page min-h-screen" style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}>
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center" aria-label="Karyashala home">
            <BrandLogo />
          </Link>
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            <a className="text-xs transition-colors hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }} href="#capabilities">
              Capabilities
            </a>
            <a className="text-xs transition-colors hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }} href="#workflow">
              Workflow
            </a>
            <a className="text-xs transition-colors hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }} href="#architecture">
              Architecture &amp; Roles
            </a>
          </nav>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden text-xs font-medium transition-colors hover:text-[var(--text-primary)] sm:inline"
              style={{ color: "var(--text-secondary)" }}
            >
              Sign in
            </Link>
            <Link
              href={workspaceHref}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[11px] font-semibold transition-colors hover:bg-[var(--cta-hover)]"
              style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)" }}
            >
              {isAuthenticated ? "Open Workspace" : "Start Free"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-medium tracking-wide sm:text-[11px]"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
                color: "var(--text-secondary)",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-warm)" }} />
              Multiplayer Docs <span style={{ color: "var(--text-muted)" }}>·</span> Live Kanban
              <span style={{ color: "var(--text-muted)" }}>·</span> Role-Based Workspaces
            </div>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Where team specs turn into live, trackable work.
            </h1>
            <p
              className="mx-auto mt-5 max-w-2xl text-sm leading-7 sm:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              Write together in conflict-free collaborative docs, then carry
              decisions into real-time Kanban boards. One role-aware workspace
              keeps the source and the work connected.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={workspaceHref}
                className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-xs font-semibold transition-colors hover:bg-[var(--cta-hover)]"
                style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)" }}
              >
                {isAuthenticated ? "Open Workspace" : "Create a workspace"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="#workflow"
                className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-hairline)",
                  color: "var(--text-primary)",
                }}
              >
                See how it works
                <ArrowDown className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div
            className="mx-auto mt-12 max-w-5xl rounded-2xl border p-2 sm:mt-16 sm:p-3"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-3 pt-1 sm:px-3">
              <div>
                <p className="text-[10px] font-semibold">One workspace, connected work</p>
                <p className="mt-1 text-[9px]" style={{ color: "var(--text-muted)" }}>
                  Explore the product surface
                </p>
              </div>
              <div
                className="inline-flex rounded-md border p-0.5"
                role="tablist"
                aria-label="Product preview"
                style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-hairline)" }}
              >
                {previewTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    aria-controls="product-preview-panel"
                    onClick={() => setActiveTab(tab.id)}
                    className="rounded px-2.5 py-1.5 text-[9px] font-medium transition-colors sm:px-3 sm:text-[10px]"
                    style={{
                      backgroundColor: activeTab === tab.id ? "var(--bg-surface)" : "transparent",
                      color: activeTab === tab.id ? "var(--text-primary)" : "var(--text-muted)",
                      boxShadow: activeTab === tab.id ? "0 0 0 1px var(--border-hairline)" : undefined,
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div id="product-preview-panel" role="tabpanel" aria-label={previewTabs.find((tab) => tab.id === activeTab)?.label}>
              <ProductPreview activeTab={activeTab} />
            </div>
          </div>
          <p className="mt-3 text-center text-[9px]" style={{ color: "var(--text-muted)" }}>
            A closer look at how docs, tasks, and workspace roles fit together.
          </p>
        </section>

        <section id="capabilities" className="scroll-mt-20 border-y" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}>
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
            <div className="max-w-xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-warm)" }}>
                Built around the work
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                The tools stay connected as work moves.
              </h2>
              <p className="mt-3 text-sm leading-6" style={{ color: "var(--text-secondary)" }}>
                From the first shared note to the last task update, keep context
                in the same workspace.
              </p>
            </div>
            <div className="mt-9 grid gap-px overflow-hidden rounded-lg border sm:grid-cols-2" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--border-hairline)" }}>
              {capabilities.map((item) => {
                const Icon = item.icon;
                return (
                  <article key={item.title} className="p-5 sm:p-6" style={{ backgroundColor: "var(--bg-surface)" }}>
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-md border"
                      style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-hairline)", color: "var(--text-secondary)" }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-4 text-sm font-semibold">{item.title}</h3>
                    <p className="mt-2 max-w-lg text-xs leading-6" style={{ color: "var(--text-secondary)" }}>
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="scroll-mt-20">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-warm)" }}>
                  A simple working loop
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                  From thought to follow-through.
                </h2>
              </div>
              <p className="max-w-md text-xs leading-6" style={{ color: "var(--text-secondary)" }}>
                Shared context shouldn&apos;t disappear when a conversation ends.
                Keep the decision, owner, and next step together.
              </p>
            </div>
            <ol className="mt-8 grid gap-3 md:grid-cols-3">
              {workflowSteps.map((step) => (
                <li
                  key={step.number}
                  className="rounded-lg border p-5 sm:p-6"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-hairline)" }}
                >
                  <span className="font-mono text-xs tabular-nums" style={{ color: "var(--accent-warm)" }}>
                    {step.number}
                  </span>
                  <h3 className="mt-5 text-sm font-semibold">{step.title}</h3>
                  <p className="mt-2 text-xs leading-6" style={{ color: "var(--text-secondary)" }}>
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="architecture" className="scroll-mt-20 border-y" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}>
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-warm)" }}>
                Architecture &amp; roles
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                Real-time collaboration, with boundaries.
              </h2>
              <p className="mt-3 max-w-lg text-xs leading-6" style={{ color: "var(--text-secondary)" }}>
                PostgreSQL keeps durable workspace data. Redis Pub/Sub fans out
                live updates, while workspace-scoped WebSocket rooms and
                role-checked mutations keep collaboration within its intended
                boundary.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {architecture.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-lg border p-4"
                    style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-hairline)" }}
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--text-secondary)" }} />
                    <div>
                      <h3 className="text-xs font-semibold">{item.title}</h3>
                      <p className="mt-1 text-[10px] leading-5" style={{ color: "var(--text-muted)" }}>
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div
            className="flex flex-col items-start justify-between gap-6 rounded-xl border p-6 sm:flex-row sm:items-center sm:p-9"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-hairline)" }}
          >
            <div className="max-w-xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-warm)" }}>
                Make the next step visible
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                Start organizing your workspace.
              </h2>
              <p className="mt-2 text-xs leading-6" style={{ color: "var(--text-secondary)" }}>
                Bring your notes, decisions, and tasks into one shared place.
              </p>
            </div>
            <Link
              href={workspaceHref}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-4 text-xs font-semibold transition-colors hover:bg-[var(--cta-hover)]"
              style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)" }}
            >
              {isAuthenticated ? "Open Workspace" : "Create a workspace"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-8 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
          <div className="max-w-sm">
            <Link href="/" className="flex w-fit items-center">
              <BrandLogo footer />
            </Link>
            <p className="mt-2 text-[10px] leading-5" style={{ color: "var(--text-muted)" }}>
              Multiplayer docs and real-time Kanban boards in one role-aware workspace.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">
            <Link href="/login" className="text-[10px] hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }}>
              Sign in
            </Link>
            <Link href="/register" className="text-[10px] hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }}>
              Create account
            </Link>
            <Link href="/privacy" className="text-[10px] hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }}>
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-[10px] hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }}>
              Terms of Service
            </Link>
            <a href="#capabilities" className="text-[10px] hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }}>
              Capabilities
            </a>
            <a href="#workflow" className="text-[10px] hover:text-[var(--text-primary)]" style={{ color: "var(--text-secondary)" }}>
              Workflow
            </a>
          </nav>
          <p className="text-[10px] tabular-nums" style={{ color: "var(--text-muted)" }}>
            © 2026 Karyashala
          </p>
        </div>
      </footer>
    </div>
  );
}
