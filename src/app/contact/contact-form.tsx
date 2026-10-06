"use client";

import { useActionState } from "react";
import { sendInquiry, type ContactState } from "./actions";

const field = "mt-1.5 w-full rounded-xl border border-line bg-background px-3 py-2.5 text-sm";
const label = "block text-xs font-semibold uppercase tracking-wider text-muted";

const TOPICS = [
  { value: "general", label: "A day charter" },
  { value: "multi_day", label: "Multi-day / overnight trip" },
  { value: "chef_dining", label: "Chef dining aboard" },
  { value: "catering", label: "Catering" },
  { value: "drinks", label: "Drinks package" },
];

export function ContactForm({ topic, defaultMessage }: { topic: string; defaultMessage?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendInquiry, {});
  if (state.sent) {
    return (
      <div className="rounded-2xl bg-sea-foam p-8">
        <h2 className="font-display text-2xl font-semibold">Thanks — we&apos;ve got it.</h2>
        <p className="mt-2 text-muted">We&apos;ll reply by email shortly with options and a quote.</p>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-5 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-2 sm:p-8">
      <label className="block sm:col-span-2">
        <span className={label}>What are you planning?</span>
        <select name="kind" defaultValue={topic} className={field}>
          {TOPICS.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={label}>Name</span>
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="block">
        <span className={label}>Email</span>
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="block">
        <span className={label}>Phone (optional)</span>
        <input name="phone" type="tel" autoComplete="tel" className={field} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={label}>Date</span>
          <input name="date" type="date" className={field} />
        </label>
        <label className="block">
          <span className={label}>Guests</span>
          <input name="guests" type="number" min={1} className={field} />
        </label>
      </div>
      <label className="block sm:col-span-2">
        <span className={label}>Tell us more</span>
        <textarea name="message" required rows={5} defaultValue={defaultMessage} className={field} />
      </label>
      {state.error && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{state.error}</p>}
      <button disabled={pending} className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
