"use client";

import { useActionState } from "react";
import { sendMagicLink, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, {});
  if (state.sent) return <p>Check your email for a sign-in link.</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm">
        Email
        <input name="email" type="email" required autoComplete="email"
          className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2" />
      </label>
      <label className="block text-sm">
        Referral code <span className="text-muted">(optional, new accounts)</span>
        <input name="referral" className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2 uppercase" />
      </label>
      {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-accent px-6 py-3 font-medium text-accent-ink disabled:opacity-60">
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
