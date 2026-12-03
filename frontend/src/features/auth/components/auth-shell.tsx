import Link from "next/link";
import { ThemeToggle } from "@/shared/theme/theme-toggle";
import { BrandLogo } from "@/features/landing/components/brand-logo";

const points = [
     {
          title: "Separate workspaces",
          detail: "Docs, boards and members stay inside the workspace they belong to.",
     },
     {
          title: "Invite by email or code",
          detail: "Send a single-use email invite, or share a workspace code you can revoke at any time.",
     },
     {
          title: "Clear roles",
          detail: "Owner, Editor and Viewer, with one owner per workspace.",
     },
];

type AuthShellProps = {
     title: string;
     subtitle: string;
     footer: React.ReactNode;
     children: React.ReactNode;
};

export function AuthShell({ title, subtitle, footer, children }: AuthShellProps) {
     return (
          <div className="landing-page min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:grid lg:grid-cols-[5fr_7fr]">
               <aside className="hidden flex-col justify-between border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-12 lg:flex">
                    <Link href="/" aria-label="Karyashala home" className="inline-flex w-fit">
                         <BrandLogo />
                    </Link>
                    <div className="max-w-sm">
                         <h2 className="font-display text-4xl font-semibold leading-[1.1]">
                              Your team’s docs and tasks, in one workspace.
                         </h2>
                         <dl className="mt-10 space-y-6">
                              {points.map((p) => (
                                   <div key={p.title}>
                                        <dt className="text-base font-semibold">{p.title}</dt>
                                        <dd className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{p.detail}</dd>
                                   </div>
                              ))}
                         </dl>
                    </div>
                    <p className="text-sm text-[var(--text-quiet)]">karyashala.tech</p>
               </aside>

               <div className="flex min-h-screen flex-col">
                    <header className="flex items-center justify-between px-6 py-5 sm:px-10">
                         <Link href="/" aria-label="Karyashala home" className="inline-flex lg:hidden">
                              <BrandLogo />
                         </Link>
                         <div className="ml-auto">
                              <ThemeToggle />
                         </div>
                    </header>
                    <main className="flex flex-1 items-start justify-center px-6 pb-16 pt-6 sm:px-10 lg:items-center lg:pt-0">
                         <div className="w-full max-w-[400px]">
                              <h1 className="font-display text-3xl font-semibold">{title}</h1>
                              <p className="mt-2 text-base text-[var(--text-secondary)]">{subtitle}</p>
                              <div className="mt-8">{children}</div>
                              <p className="mt-8 text-sm text-[var(--text-secondary)]">{footer}</p>
                         </div>
                    </main>
               </div>
          </div>
     );
}