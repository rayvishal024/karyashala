"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth, authApi } from "@/features/auth";
import { ApiClientError } from "@/lib/api-client";
import { AuthShell } from "@/features/auth/components/auth-shell";
import {
     AuthFallback,
     Field,
     FormError,
     GoogleButton,
     OrDivider,
     PasswordInput,
     SubmitButton,
     inputClass,
     linkClass,
} from "@/features/auth/components/auth-fields";

function LoginContent() {
     const { login } = useAuth();
     const searchParams = useSearchParams();
     const oauthError = searchParams.get("error");
     const requestedRedirect = searchParams.get("redirect");
     const redirectTo =
          requestedRedirect?.startsWith("/") &&
               !requestedRedirect.startsWith("//") &&
               !requestedRedirect.includes("\\") &&
               !/[\u0000-\u001f\u007f]/.test(requestedRedirect)
               ? requestedRedirect
               : null;
     const safeRedirect = redirectTo ?? "/dashboard";

     const [email, setEmail] = useState("");
     const [password, setPassword] = useState("");
     const [error, setError] = useState<string | null>(
          oauthError ? "Google sign-in failed. Please try again." : null,
     );
     const [submitting, setSubmitting] = useState(false);

     const handleSubmit = async (e: FormEvent) => {
          e.preventDefault();
          if (submitting) return;
          setError(null);
          setSubmitting(true);
          try {
               await login({ email: email.trim(), password }, redirectTo);
          } catch (err) {
               setError(err instanceof ApiClientError ? err.message : "Unable to sign in. Please try again.");
          } finally {
               setSubmitting(false);
          }
     };

     const registerHref = redirectTo
          ? `/register?redirect=${encodeURIComponent(redirectTo)}`
          : "/register";

     return (
          <AuthShell
               title="Sign in"
               subtitle="Welcome back. Sign in to open your workspaces."
               footer={
                    <>
                         New to Karyashala?{" "}
                         <Link href={registerHref} className={linkClass}>
                              Create an account
                         </Link>
                    </>
               }
          >
               {error && <FormError message={error} />}

               <form onSubmit={handleSubmit} className="space-y-4">
                    <Field id="email" label="Email">
                         <input
                              id="email"
                              type="email"
                              autoComplete="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="you@example.com"
                              className={inputClass}
                         />
                    </Field>
                    <Field id="password" label="Password">
                         <PasswordInput
                              id="password"
                              value={password}
                              onChange={setPassword}
                              autoComplete="current-password"
                              placeholder="Your password"
                         />
                    </Field>
                    <SubmitButton disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</SubmitButton>
               </form>

               <OrDivider />

               <GoogleButton
                    href={authApi.getGoogleAuthUrl(safeRedirect)}
                    onClick={() => {
                         try {
                              window.sessionStorage.setItem("post_auth_redirect", safeRedirect);
                         } catch {
                              setError("Unable to save your redirect preference.");
                         }
                    }}
               />
          </AuthShell>
     );
}

export default function LoginPage() {
     return (
          <Suspense fallback={<AuthFallback />}>
               <LoginContent />
          </Suspense>
     );
}