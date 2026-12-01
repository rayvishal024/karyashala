import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import { AuthProvider } from "@/features/auth";
import "./globals.css";

const siteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);
const metadataBase = siteOrigin ? new URL(siteOrigin) : undefined;
const socialImage = metadataBase
  ? new URL("/brand/og-image-1200x630.png", metadataBase).toString()
  : undefined;

export const metadata: Metadata = {
  ...(metadataBase ? { metadataBase } : {}),
  title: {
    default: "Karyashala — Docs and Kanban in one workspace",
    template: "%s | Karyashala",
  },
  description:
    "Write together in multiplayer docs, turn decisions into Kanban tasks, and keep team work in one role-aware workspace.",
  applicationName: "Karyashala",
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/brand/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Karyashala",
    title: "Karyashala — Docs and Kanban in one workspace",
    description:
      "Write together in multiplayer docs, turn decisions into Kanban tasks, and keep team work in one role-aware workspace.",
    ...(socialImage
      ? {
          images: [
            {
              url: socialImage,
              width: 1200,
              height: 630,
              alt: "Karyashala — Docs and Kanban in one workspace",
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "Karyashala — Docs and Kanban in one workspace",
    description:
      "Write together in multiplayer docs, turn decisions into Kanban tasks, and keep team work in one role-aware workspace.",
    ...(socialImage ? { images: [socialImage] } : {}),
  },
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  colorScheme: "light dark",
};

const themeInitScript = `
  (function() {
    try {
      var stored = localStorage.getItem('karyashala-theme');
      var resolved = (stored === 'light' || stored === 'dark')
        ? stored
        : 'dark';
      document.documentElement.classList.add(resolved);
      document.documentElement.style.colorScheme = resolved;
    } catch (e) {
      document.documentElement.classList.add('dark');
    }
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}