import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/shared/theme/theme-toggle";

export function LegalPageLayout({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div
      className="landing-page min-h-screen"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <header
        className="border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="Karyashala home" className="inline-flex">
            <Image
              src="/brand/karyashala-logo-light.svg"
              alt="Karyashala"
              width={1003}
              height={180}
              className="h-7 w-auto dark:hidden"
              priority
            />
            <Image
              src="/brand/karyashala-logo-dark.svg"
              alt="Karyashala"
              width={1003}
              height={180}
              className="hidden h-7 w-auto dark:block"
              priority
            />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-medium hover:text-[var(--text-primary)]"
              style={{ color: "var(--text-secondary)" }}
            >
              Home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div
          className="rounded-xl border p-5 sm:p-9"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: "var(--accent-warm)" }}
          >
            Karyashala · Legal
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p
            className="mt-4 text-sm leading-7"
            style={{ color: "var(--text-secondary)" }}
          >
            {intro}
          </p>
          <div
            className="mt-7 border-t pt-7"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            {children}
          </div>
        </div>
      </main>

      <footer
        className="border-t"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
            © 2026 Karyashala ·{" "}
            <a href="https://karyashala.tech">karyashala.tech</a>
          </p>
          <nav
            aria-label="Legal navigation"
            className="flex flex-wrap gap-x-5 gap-y-2 text-[10px]"
          >
            <Link
              href="/privacy"
              className="hover:text-[var(--text-primary)]"
              style={{ color: "var(--text-secondary)" }}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-[var(--text-primary)]"
              style={{ color: "var(--text-secondary)" }}
            >
              Terms of Service
            </Link>
            <a
              href="mailto:rayvishal2005@gmail.com"
              className="hover:text-[var(--text-primary)]"
              style={{ color: "var(--text-secondary)" }}
            >
              Contact
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-8 first:mt-0">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div
        className="mt-3 space-y-3 text-sm leading-7"
        style={{ color: "var(--text-secondary)" }}
      >
        {children}
      </div>
    </section>
  );
}

export function LegalEmailLink() {
  return (
    <a
      href="mailto:rayvishal2005@gmail.com"
      className="font-medium underline decoration-[var(--border-input)] underline-offset-4 hover:text-[var(--text-primary)]"
      style={{ color: "var(--text-primary)" }}
    >
      rayvishal2005@gmail.com
    </a>
  );
}
