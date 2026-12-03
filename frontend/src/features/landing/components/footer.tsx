import Link from "next/link";
import { BrandLogo } from "./brand-logo";

const groups = [
     {
          title: "Product", links: [
               { href: "#product", label: "Product" },
               { href: "#how-it-works", label: "How it works" },
               { href: "#roles", label: "Roles" },
               { href: "#faq", label: "FAQ" },
          ]
     },
     {
          title: "Account", links: [
               { href: "/login", label: "Sign in" },
               { href: "/register", label: "Create account" },
          ]
     },
     {
          title: "Legal", links: [
               { href: "/privacy", label: "Privacy Policy" },
               { href: "/terms", label: "Terms of Service" },
          ]
     },
];

export function Footer() {
     return (
          <footer className="border-t border-hairline">
               <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
                    <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
                         <div>
                              <Link href="/" aria-label="Karyashala home" className="inline-flex"><BrandLogo size="footer" /></Link>
                              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-2">
                                   Multiplayer docs and a live Kanban board in one workspace.
                              </p>
                         </div>
                         {groups.map((g) => (
                              <nav key={g.title} aria-label={g.title}>
                                   <h2 className="text-sm font-semibold text-ink">{g.title}</h2>
                                   <ul className="mt-4 space-y-3">
                                        {g.links.map((l) => (
                                             <li key={l.href}>
                                                  {l.href.startsWith("#") ? (
                                                       <a href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink">{l.label}</a>
                                                  ) : (
                                                       <Link href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink">{l.label}</Link>
                                                  )}
                                             </li>
                                        ))}
                                   </ul>
                              </nav>
                         ))}
                    </div>
                    <p className="mt-12 text-sm text-muted">© 2026 Karyashala</p>
               </div>
          </footer>
     );
}