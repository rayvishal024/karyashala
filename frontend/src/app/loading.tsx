import Image from "next/image";

export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-5 px-5"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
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
      <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
        <span
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
          aria-hidden="true"
        />
        Loading your workspace…
      </div>
    </main>
  );
}
