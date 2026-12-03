import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import { AuthProvider } from "@/features/auth";
import "./globals.css";

// One family, used at every size. The opsz axis lets it cut sturdy and tight at display
// sizes and plain at reading sizes; wdth lets headlines run slightly condensed.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});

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
  // Matches the product canvas in each theme (was slate #0F172A).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f5" },
    { media: "(prefers-color-scheme: dark)", color: "#171615" },
  ],
  colorScheme: "light dark",
};

// First-time visitors follow their system setting (was: always dark).
// A saved choice from the theme toggle still wins.
const themeInitScript = `
  (function() {
    try {
      var stored = localStorage.getItem('karyashala-theme');
      var resolved = (stored === 'light' || stored === 'dark')
        ? stored
        : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      document.documentElement.classList.add(resolved);
      document.documentElement.style.colorScheme = resolved;
    } catch (e) {
      document.documentElement.classList.add('light');
    }
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={bricolage.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}