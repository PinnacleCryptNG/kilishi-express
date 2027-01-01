"use client";

import { useActionState, useEffect, useId, useState, type FormEvent } from "react";
import { choosePassword, signIn } from "@/app/dashboard/actions";
import { button, field } from "@/components/dashboard/ui";
import type { SignInResult } from "@/lib/dashboard";

const input = `${field} mt-1.5 font-medium`;

/** A full page load, so nothing remembered from before signing in is reused. */
function useOpenDashboard(signedIn: boolean | undefined) {
  useEffect(() => {
    if (signedIn) window.location.replace("/dashboard");
  }, [signedIn]);
}

/** React empties a form once it's sent. This keeps what was typed, so a refused password can be checked. */
const keepTyped = (event: FormEvent) => event.preventDefault();

function PasswordField({ label, busy, autoComplete, minLength }: {
  label: string;
  /** Hidden again while it's being sent. */
  busy: boolean;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="text-lg font-extrabold">{label}</label>
      <div className="relative mt-1.5">
        {/* Edge adds its own eye here, which would sit under the button. */}
        <input id={id} name="password" type={shown && !busy ? "text" : "password"} required minLength={minLength} autoComplete={autoComplete} autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`${field} pr-22 font-medium [&::-ms-reveal]:hidden`} />
        <button type="button" aria-controls={id} aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)} className="absolute inset-y-1 right-1 min-w-18 rounded-lg px-3 text-lg font-extrabold text-ink hover:bg-surface">
          {shown ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

export function SignInForm() {
  const [state, action, busy] = useActionState<SignInResult, FormData>(signIn, {});
  useOpenDashboard(state.signedIn);
  return (
    <form action={action} onReset={keepTyped} className="mt-6 grid gap-4">
      <label className="text-lg font-extrabold">Email<input name="email" type="email" required autoComplete="username" className={input} /></label>
      <PasswordField label="Password" busy={busy} autoComplete="current-password" />
      {state.error ? <p role="alert" className="font-extrabold text-danger">{state.error}</p> : null}
      <button type="submit" disabled={busy || state.signedIn} className={button.main}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="text-muted">First time here, or forgot your password? Ask the owner for a sign-in link. It lets you choose a password.</p>
    </form>
  );
}

export function PasswordForm({ token }: { token: string }) {
  const [state, action, busy] = useActionState<SignInResult, FormData>(choosePassword, {});
  useOpenDashboard(state.signedIn);
  return (
    <form action={action} onReset={keepTyped} className="mt-6 grid gap-4">
      <input type="hidden" name="token" value={token} />
      <PasswordField label="New password, at least 10 characters" busy={busy} autoComplete="new-password" minLength={10} />
      {state.error ? <p role="alert" className="font-extrabold text-danger">{state.error}</p> : null}
      <button type="submit" disabled={busy || state.signedIn} className={button.main}>{busy ? "Saving…" : "Save and open the dashboard"}</button>
    </form>
  );
}
