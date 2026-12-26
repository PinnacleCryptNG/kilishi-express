"use client";

import { useActionState, useEffect } from "react";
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

export function SignInForm() {
  const [state, action, busy] = useActionState<SignInResult, FormData>(signIn, {});
  useOpenDashboard(state.signedIn);
  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="text-lg font-extrabold">Email<input name="email" type="email" required autoComplete="username" className={input} /></label>
      <label className="text-lg font-extrabold">Password<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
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
    <form action={action} className="mt-6 grid gap-4">
      <input type="hidden" name="token" value={token} />
      <label className="text-lg font-extrabold">
        New password, at least 10 characters
        <input name="password" type="password" required minLength={10} autoComplete="new-password" className={input} />
      </label>
      {state.error ? <p role="alert" className="font-extrabold text-danger">{state.error}</p> : null}
      <button type="submit" disabled={busy || state.signedIn} className={button.main}>{busy ? "Saving…" : "Save and open the dashboard"}</button>
    </form>
  );
}
