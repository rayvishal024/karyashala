"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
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

function RegisterContent() {
     const { register } = useAuth();
     const searchParams = useSearchParams();
     const redirectTo = searchParams.get("redirect");

     const [name, setName] = useState("");
     const [email, setEmail] = useState("");
     const [password, setPassword] = useState("");
     const [error, setError] = useState<string | null>(null);
     const [submitting, setSubmitting] = useState(false);

     const rules = [
          { label: "8+ characters", met: password.length >= 8 },
          { label: "Uppercase letter", met: /[A-Z]/.test(password) },
          { label: "Lowercase letter", met: /[a-z]/.test(password) },
          { label: "Number", met: /[0-9]/.test(password) },
     ];

     const handleSubmit = async (e: FormEvent) => {
          e.preventDefault();
          if (submitting) return;
          setError(null);
          setSubmitting(true);
          try {
               await register({ name: name.trim(), email: email.trim(), password }, redirectTo);
          } catch (err) {
               setError(err instanceof ApiClientError ? err.message : "Unable to create account. Please try again.");
          } finally {
               setSubmitting(false);
          }
     };

     const loginHref = redirectTo
          ? `/login?redirect=${encodeURIComponent(redirectTo)}`
          : "/login";

     return (
          <AuthShell
               title="Create your account"
               subtitle="Create an account to start your first workspace."
               footer={
                    <>
                         Already have an account?{" "}
                         <Link href={loginHref} className={linkClass}>
                              Sign in
                         </Link>
                    </>
               }
          >
               {error && <FormError message={error} />}

               <form onSubmit={handleSubmit} className="space-y-4">
                    <Field id="name" label="Full name">
                         <input
                              id="name"
                              type="text"
                              autoComplete="name"
                              required
                              minLength={2}
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Aarav Sharma"
                              className={inputClass}
                         />
                    </Field>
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
                              autoComplete="new-password"
                              placeholder="Create a password"
                              minLength={8}
                         />
                         {password.length > 0 && (
                              <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5" aria-label="Password requirements">
                                   {rules.map((r) => (
                                        <li
                                             key={r.label}
                                             className={`flex items-center gap-1.5 text-[13px] ${r.met ? "text-[var(--success-text)]" : "text-[var(--text-quiet)]"
                                                  }`}
                                        >
                                             <Check className="h-3.5 w-3.5 shrink-0" />
                                             {r.label}
                                             <span className="sr-only">{r.met ? "(met)" : "(not met)"}</span>
                                        </li>
                                   ))}
                              </ul>
                         )}
                    </Field>
                    <SubmitButton disabled={submitting}>
                         {submitting ? "Creating account…" : "Create account"}
                    </SubmitButton>
               </form>

               <OrDivider />

               <GoogleButton href={authApi.getGoogleAuthUrl()} />
          </AuthShell>
     );
}

export default function RegisterPage() {
     return (
          <Suspense fallback={<AuthFallback />}>
               <RegisterContent />
          </Suspense>
     );
}