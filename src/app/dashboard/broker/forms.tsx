"use client";

import { useActionState } from "react";
import { buttonClass, inputClass } from "@/components/dashboard";
import { createDiscountCode, createQuoteLink, uploadExternalCharter, type ActionState } from "./actions";

function Result({ state }: { state: ActionState }) {
  if (state.error) return <p className="text-sm text-red-600" role="alert">{state.error}</p>;
  if (state.ok) return <p className="break-all text-sm text-green-700">{state.ok}</p>;
  return null;
}

type Boat = { id: string; name: string };

function BoatSelect({ boats }: { boats: Boat[] }) {
  return (
    <select name="yacht_id" required aria-label="Boat" className={inputClass}>
      {boats.map((b) => (
        <option key={b.id} value={b.id}>{b.name}</option>
      ))}
    </select>
  );
}

export function QuoteForm({ boats }: { boats: Boat[] }) {
  const [state, action, pending] = useActionState(createQuoteLink, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <BoatSelect boats={boats} />
      <input name="price" type="number" required min={1} placeholder="Quoted price ($)" aria-label="Quoted price" className={inputClass} />
      <input name="details" placeholder="Client, date, details" aria-label="Details" className={`${inputClass} flex-1`} />
      <button disabled={pending} className={buttonClass}>Create payment link</button>
      <div className="w-full"><Result state={state} /></div>
    </form>
  );
}

export function DiscountForm() {
  const [state, action, pending] = useActionState(createDiscountCode, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input name="code" required placeholder="CODE" aria-label="Code" className={`${inputClass} uppercase`} />
      <select name="kind" aria-label="Type" className={inputClass}>
        <option value="percent">% off</option>
        <option value="flat">$ off</option>
      </select>
      <input name="amount" type="number" required min={1} placeholder="Amount" aria-label="Amount" className={inputClass} />
      <button disabled={pending} className={buttonClass}>Create code</button>
      <div className="w-full"><Result state={state} /></div>
    </form>
  );
}

export function ExternalCharterForm({ boats }: { boats: Boat[] }) {
  const [state, action, pending] = useActionState(uploadExternalCharter, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <BoatSelect boats={boats} />
      <input name="date" type="date" required aria-label="Start date" className={inputClass} />
      <input name="days" type="number" min={1} max={30} defaultValue={1} aria-label="Days" className={`${inputClass} w-20`} />
      <input name="note" placeholder="Note (optional)" aria-label="Note" className={`${inputClass} flex-1`} />
      <button disabled={pending} className={buttonClass}>Block dates</button>
      <div className="w-full"><Result state={state} /></div>
    </form>
  );
}
