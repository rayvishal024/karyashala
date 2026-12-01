"use client";

import Image from "next/image";
import Link from "next/link";

export function RouteError({
  retry,
  error,
}: {
  retry: () => void;
  error: unknown;
}) {
  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <main
      className="flex min-h-screen items-center justify-center px-5 py-16"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <section
        className="w-full max-w-md rounded-xl border p-6 text-center sm:p-8"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <Link href="/" className="mx-auto inline-flex" aria-label="Karyashala home">
          <Image
            src="/brand/karyashala-logo-light.svg"
            alt="Karyashala"
            width={1003}
            height={180}
            className="h-8 w-auto dark:hidden"
            priority
          />
          <Image
            src="/brand/karyashala-logo-dark.svg"
            alt="Karyashala"
            width={1003}
            height={180}
            className="hidden h-8 w-auto dark:block"
            priority
          />
        </Link>
        <p
          className="mt-8 text-[10px] font-semibold uppercase tracking-[0.16em]"
          style={{ color: "var(--accent-warm)" }}
        >
          We hit a snag
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">
          This page couldn&apos;t load.
        </h1>
        <p className="mt-2 text-xs leading-6" style={{ color: "var(--text-secondary)" }}>
          Try again. If the problem continues, return to the home page and try
          again later.
        </p>
        {digest && (
          <p className="mt-3 font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
            Reference: {digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={retry}
            className="inline-flex h-9 items-center rounded-md px-3 text-xs font-semibold transition-colors hover:bg-[var(--cta-hover)]"
            style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)" }}
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
              color: "var(--text-primary)",
            }}
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
