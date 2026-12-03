"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth";
import { HeroDemo } from "./hero-demo";

export function Hero() {
     const { user, isLoading } = useAuth();
     const isAuthenticated = !isLoading && Boolean(user);
     const ctaHref = isAuthenticated ? "/dashboard" : "/register?redirect=%2Fdashboard";
     const ctaLabel = isAuthenticated ? "Open workspace" : "Start free";

     return (
          <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
               <div className="grid items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-14">
                    <div>
                         <h1 className="font-display text-display font-semibold text-ink">
                              <span className="block">Write the plan.</span>
                              <span className="block">Run the work.</span>
                         </h1>
                         <p className="mt-5 max-w-sm text-lead text-ink-2">
                              Live docs and Kanban, linked together.
                         </p>
                         <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                              <Link
                                   href={ctaHref}
                                   className={`inline-flex h-12 items-center rounded-md bg-cta px-6 text-base font-medium text-cta-fg transition-colors hover:bg-cta-hover ${isLoading ? "invisible" : ""
                                        }`}
                              >
                                   {ctaLabel}
                              </Link>
                              <a
                                   href="#how-it-works"
                                   className="text-base font-medium text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-accent"
                              >
                                   See how it works
                              </a>
                         </div>
                    </div>
                    <HeroDemo />
               </div>
          </section>
     );
}