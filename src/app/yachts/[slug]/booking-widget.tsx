"use client";

import { useActionState, useMemo, useState } from "react";
import type { AddOnDefinition } from "@/lib/domain/addons";
import { formatUsd } from "@/lib/domain/money";
import { quoteCheckout } from "@/lib/domain/pricing";
import { startBooking, type BookState } from "./actions";

interface Props {
  slug: string;
  charterPrice: number;
  gratuityIncluded: boolean;
  addOns: AddOnDefinition[];
  unavailableDates: string[];
}

export function BookingWidget({ slug, charterPrice, gratuityIncluded, addOns, unavailableDates }: Props) {
  const [state, action, pending] = useActionState<BookState, FormData>(startBooking, {});
  const [qty, setQty] = useState<Record<string, number>>({});
  const [date, setDate] = useState("");
  const blocked = date !== "" && unavailableDates.includes(date);

  // Preview only — the server reprices everything from the database.
  const quote = useMemo(
    () =>
      quoteCheckout({
        basePrice: charterPrice,
        gratuityIncluded,
        addOns: addOns.map((a) => ({ name: a.name, unitPrice: a.unitPrice, quantity: qty[a.slug] ?? 0 })),
      }),
    [charterPrice, gratuityIncluded, addOns, qty],
  );

  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
      <input type="hidden" name="slug" value={slug} />
      <h2 className="font-display text-2xl font-semibold">Book this boat</h2>

      <label className="block text-sm">
        Date
        <input type="date" name="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)}
          className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2" />
      </label>
      {blocked && <p className="text-sm text-red-600">That date is already booked.</p>}

      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          Name
          <input name="name" required className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          Guests
          <input name="guests" type="number" min={1} className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          Email
          <input name="email" type="email" required className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          Phone
          <input name="phone" type="tel" className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2" />
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Audio & DJ add-ons</legend>
        {addOns.map((a) => (
          <label key={a.slug} className="flex items-center justify-between gap-3 text-sm">
            <span>
              {a.name} <span className="text-muted">— {formatUsd(a.unitPrice)}{a.unit === "hour" ? "/hr" : ""}</span>
            </span>
            <input type="number" name={`addon:${a.slug}`} min={0} max={a.maxQuantity} value={qty[a.slug] ?? 0}
              onChange={(e) => setQty({ ...qty, [a.slug]: Math.min(Number(e.target.value) || 0, a.maxQuantity) })}
              className="w-16 rounded border border-line bg-background px-2 py-1" aria-label={`${a.name} quantity`} />
          </label>
        ))}
      </fieldset>

      <label className="block text-sm">
        Discount code
        <input name="discount" className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2 uppercase" />
      </label>

      <dl className="space-y-1 border-t border-line pt-3 text-sm">
        {quote.lines.map((l) => (
          <div key={l.label} className="flex justify-between">
            <dt className="text-muted">{l.label}</dt>
            <dd>{formatUsd(l.amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between font-semibold">
          <dt>Total</dt>
          <dd>{formatUsd(quote.total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Due today (deposit)</dt>
          <dd className="font-semibold">{formatUsd(quote.deposit)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Remaining balance</dt>
          <dd>{formatUsd(quote.balance)}</dd>
        </div>
      </dl>

      {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
      <button disabled={pending || blocked}
        className="w-full rounded-full bg-accent px-6 py-3 font-medium text-accent-ink disabled:opacity-60">
        {pending ? "Starting checkout…" : "Pay deposit"}
      </button>
      <p className="text-xs text-muted">Discount codes are applied at checkout. Catering and drinks are arranged after booking.</p>
    </form>
  );
}
