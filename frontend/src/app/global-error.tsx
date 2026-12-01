"use client";

import { RouteError } from "@/shared/ui/route-error";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        <RouteError error={error} retry={retry} />
      </body>
    </html>
  );
}
