"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth";
import { HeroDemo } from "./hero-demo";

export function Hero() {
     const { user, isLoading } = useAuth();
     const isAuthenticated = !isLoading && Boolean(user);
     const ctaHref = isAuthenticated
          ? "/dashboard"
          : "/register?redirect=%2Fdashboard";
     const ctaLabel = isAuthenticated ? "Open workspace" : "Start free";

     return (
          <section className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:pt-24">
               <h1 className="font-display text-display font-semibold text-ink">
                    <span className="block">Write the plan.</span>
                    <span className="block">Run the work.</span>
               </h1>

               <p className="mt-6 max-w-[34rem] text-lead text-ink-2">
                    Draft specs together with live cursors and comments. Turn any action
                    item into a card on a live board, and keep the two linked.
               </p>

               <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <Link
                         href={ctaHref}
                         className={`inline-flex h-11 items-center rounded-md bg-cta px-5 text-[15px] font-medium text-cta-fg transition-colors hover:bg-cta-hover ${isLoading ? "invisible" : ""
                              }`}
                    >
                         {ctaLabel}
                    </Link>
                    <a
                         href="#how-it-works"
                         className="text-[15px] font-medium text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-accent"
                    >
                         See how it works
                    </a>
               </div>

               <div className="mt-12 sm:mt-16">
                    <HeroDemo />
               </div>
          </section>
     );
}