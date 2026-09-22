"use client";

import { useActionState } from "react";
import { WarningCircle } from "@phosphor-icons/react";
import { loginAction, type LoginState } from "@/lib/cms/admin/auth-actions";
import { buttonClass, inputClass, labelClass } from "./ui";

export function LoginForm({ next, initialError }: { next: string; initialError?: string | null }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {
    error: initialError ?? null,
    email: "",
  });

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="next" value={next} />

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-800/20 bg-red-50 px-3.5 py-3 text-[13.5px] leading-relaxed text-red-900"
        >
          <WarningCircle size={18} className="mt-0.5 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="login-email" className={labelClass}>
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          defaultValue={state.email}
          key={state.email}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="login-password" className={labelClass}>
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={pending} className={`${buttonClass.primary} mt-2 py-3`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
