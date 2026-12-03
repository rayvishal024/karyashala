"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/features/auth";
import { ThemeToggle } from "@/shared/theme/theme-toggle";
import { BrandLogo } from "./brand-logo";

// These ids will exist as we build each section. Keep names and ids identical.
const navLinks = [
     { href: "#product", label: "Product" },
     { href: "#how-it-works", label: "How it works" },
     { href: "#roles", label: "Roles" },
     { href: "#faq", label: "FAQ" },
];

export function Navbar() {
     const { user, isLoading } = useAuth();
     const [open, setOpen] = useState(false);
     const [scrolled, setScrolled] = useState(false);
     const menuButtonRef = useRef<HTMLButtonElement>(null);

     const isAuthenticated = !isLoading && Boolean(user);
     const ctaHref = isAuthenticated
          ? "/dashboard"
          : "/register?redirect=%2Fdashboard";
     const ctaLabel = isAuthenticated ? "Open workspace" : "Start free";

     // The hairline only appears once the page has moved under the bar.
     useEffect(() => {
          const onScroll = () => setScrolled(window.scrollY > 8);
          onScroll();
          window.addEventListener("scroll", onScroll, { passive: true });
          return () => window.removeEventListener("scroll", onScroll);
     }, []);

     // Escape closes the mobile menu and returns focus to its button.
     useEffect(() => {
          if (!open) return;
          const onKeyDown = (event: KeyboardEvent) => {
               if (event.key === "Escape") {
                    setOpen(false);
                    menuButtonRef.current?.focus();
               }
          };
          window.addEventListener("keydown", onKeyDown);
          return () => window.removeEventListener("keydown", onKeyDown);
     }, [open]);

     const headerState = open
          ? "border-hairline bg-canvas"
          : scrolled
               ? "border-hairline bg-canvas/85 backdrop-blur-md"
               : "border-transparent bg-canvas";

     // Hidden until auth state is known, so returning users never see
     // "Start free" flash before it becomes "Open workspace".
     const authState = isLoading ? "invisible" : "";

     return (
          <>
               <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-cta focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-cta-fg"
               >
                    Skip to content
               </a>

               <header
                    className={`sticky top-0 z-40 border-b transition-colors duration-200 ${headerState}`}
               >
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
                         <div className="flex items-center gap-10">
                              <Link
                                   href="/"
                                   aria-label="Karyashala home"
                                   className="flex shrink-0 items-center"
                              >
                                   <BrandLogo />
                              </Link>

                              <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
                                   {navLinks.map((link) => (
                                        <a
                                             key={link.href}
                                             href={link.href}
                                             className="text-sm font-medium text-ink-2 underline decoration-transparent decoration-2 underline-offset-[10px] transition-colors hover:text-ink hover:decoration-accent"
                                        >
                                             {link.label}
                                        </a>
                                   ))}
                              </nav>
                         </div>

                         {/* Desktop actions */}
                         <div className="hidden items-center gap-1 md:flex">
                              <div className={`flex items-center gap-1 ${authState}`}>
                                   {!isAuthenticated && (
                                        <Link
                                             href="/login"
                                             className="rounded-md px-3 py-2 text-sm font-medium text-ink-2 transition-colors hover:text-ink"
                                        >
                                             Sign in
                                        </Link>
                                   )}
                                   <Link
                                        href={ctaHref}
                                        className="inline-flex h-9 items-center rounded-md bg-cta px-4 text-sm font-medium text-cta-fg transition-colors hover:bg-cta-hover"
                                   >
                                        {ctaLabel}
                                   </Link>
                              </div>
                              <div className="ml-2">
                                   <ThemeToggle />
                              </div>
                         </div>

                         {/* Mobile actions */}
                         <div className="flex items-center gap-1 md:hidden">
                              <Link
                                   href={ctaHref}
                                   className={`inline-flex h-9 items-center rounded-md bg-cta px-3 text-sm font-medium text-cta-fg transition-colors hover:bg-cta-hover ${authState}`}
                              >
                                   {ctaLabel}
                              </Link>
                              <button
                                   ref={menuButtonRef}
                                   type="button"
                                   aria-expanded={open}
                                   aria-controls="mobile-menu"
                                   aria-label={open ? "Close menu" : "Open menu"}
                                   onClick={() => setOpen((value) => !value)}
                                   className="flex h-11 w-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-subtle"
                              >
                                   {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                              </button>
                         </div>
                    </div>

                    {/* Mobile menu: grows open on tap; invisible (and unfocusable) when closed */}
                    <div
                         id="mobile-menu"
                         className={`grid transition-[grid-template-rows,visibility] duration-200 motion-reduce:transition-none md:hidden ${open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
                              }`}
                    >
                         <div className="overflow-hidden">
                              <nav
                                   aria-label="Mobile"
                                   className="mx-auto max-w-6xl px-5 pb-5 pt-1 sm:px-8"
                              >
                                   <ul>
                                        {navLinks.map((link) => (
                                             <li key={link.href}>
                                                  <a
                                                       href={link.href}
                                                       onClick={() => setOpen(false)}
                                                       className="block py-3 text-lg font-medium text-ink"
                                                  >
                                                       {link.label}
                                                  </a>
                                             </li>
                                        ))}
                                   </ul>
                                   <div className="mt-2 flex items-center justify-between border-t border-hairline pt-4">
                                        {!isAuthenticated ? (
                                             <Link
                                                  href="/login"
                                                  onClick={() => setOpen(false)}
                                                  className="text-base font-medium text-ink-2 transition-colors hover:text-ink"
                                             >
                                                  Sign in
                                             </Link>
                                        ) : (
                                             <span />
                                        )}
                                        <ThemeToggle />
                                   </div>
                              </nav>
                         </div>
                    </div>
               </header>
          </>
     );
}