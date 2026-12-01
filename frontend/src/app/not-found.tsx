import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you requested could not be found.",
};

export default function NotFound() {
  return (
    <main
      className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-5 py-16"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <section className="w-full max-w-lg text-center">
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
          className="mt-12 font-mono text-sm tabular-nums"
          style={{ color: "var(--accent-warm)" }}
        >
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          This page isn&apos;t here.
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6" style={{ color: "var(--text-secondary)" }}>
          The link may be out of date, or the page may have moved. Head back
          home and find your way from there.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-xs font-semibold transition-colors hover:bg-[var(--cta-hover)]"
            style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
          <Link
            href="/login"
            className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
              color: "var(--text-primary)",
            }}
          >
            Sign in
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </section>
    </main>
  );
}
