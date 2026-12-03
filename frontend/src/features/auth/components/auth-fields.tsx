"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export const inputClass =
     "h-11 w-full rounded-md border border-[var(--border-input)] bg-[var(--bg-surface)] px-3.5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--border-input)]";

export const linkClass =
     "font-medium text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-input)] transition-colors hover:decoration-[var(--accent-warm)]";

export function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
     return (
          <div>
               <label htmlFor={id} className="mb-2 block text-sm font-medium">
                    {label}
               </label>
               {children}
          </div>
     );
}

type PasswordInputProps = {
     id: string;
     value: string;
     onChange: (value: string) => void;
     autoComplete: string;
     placeholder: string;
     minLength?: number;
};

export function PasswordInput({ id, value, onChange, autoComplete, placeholder, minLength }: PasswordInputProps) {
     const [visible, setVisible] = useState(false);
     return (
          <div className="relative">
               <input
                    id={id}
                    type={visible ? "text" : "password"}
                    autoComplete={autoComplete}
                    required
                    minLength={minLength}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className={`${inputClass} pr-11`}
               />
               <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? "Hide password" : "Show password"}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--text-quiet)] transition-colors hover:text-[var(--text-primary)]"
               >
                    {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
               </button>
          </div>
     );
}

export function FormError({ message }: { message: string }) {
     return (
          <div
               role="alert"
               className="mb-5 rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger-text)]"
          >
               {message}
          </div>
     );
}

export function SubmitButton({ children, disabled }: { children: React.ReactNode; disabled: boolean }) {
     return (
          <button
               type="submit"
               disabled={disabled}
               className="mt-2 h-11 w-full cursor-pointer rounded-md bg-[var(--cta-bg)] text-[15px] font-medium text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
               {children}
          </button>
     );
}

export function OrDivider() {
     return (
          <div className="my-6 flex items-center gap-4 text-sm text-[var(--text-quiet)]">
               <span className="h-px flex-1 bg-[var(--border-hairline)]" />
               or
               <span className="h-px flex-1 bg-[var(--border-hairline)]" />
          </div>
     );
}

export function GoogleButton({ href, onClick }: { href: string; onClick?: () => void }) {
     return (
          <a
               href={href}
               onClick={onClick}
               className="flex h-11 w-full items-center justify-center rounded-md border border-[var(--border-input)] bg-[var(--bg-surface)] text-[15px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
               Continue with Google
          </a>
     );
}

export function AuthFallback() {
     return (
          <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)]">
               <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          </div>
     );
}