"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth";

export function FinalCta() {
     const { user, isLoading } = useAuth();
     const isAuthenticated = !isLoading && Boolean(user);

     return (
          <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
               <div className="rounded-2xl bg-cta px-6 py-12 text-cta-fg sm:px-12 sm:py-16">
                    <h2 className="font-display max-w-xl text-headline font-semibold">Start with one workspace.</h2>
                    <p className="mt-4 max-w-md text-lead opacity-80">
                         Create a workspace, write the first doc, and turn its action items into tasks.
                    </p>
                    <Link
                         href={isAuthenticated ? "/dashboard" : "/register?redirect=%2Fdashboard"}
                         className={`mt-8 inline-flex h-11 items-center rounded-md bg-cta-fg px-5 text-[15px] font-medium text-cta transition-opacity hover:opacity-90 ${isLoading ? "invisible" : ""}`}
                    >
                         {isAuthenticated ? "Open workspace" : "Start free"}
                    </Link>
               </div>
          </section>
     );
}