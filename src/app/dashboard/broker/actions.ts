"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { validateBrokerQuote } from "@/lib/domain/commissions";
import { dollars } from "@/lib/domain/money";
import { stripe } from "@/lib/payments/stripe";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export interface ActionState {
  ok?: string;
  error?: string;
}

async function currentBroker() {
  const profile = await requireRole("broker");
  const supabase = await createClient();
  const { data: broker } = await supabase.from("brokers").select("id, approved").eq("user_id", profile.id).maybeSingle();
  if (!broker?.approved) throw new Error("Broker account is not approved yet");
  return { profile, broker, supabase };
}

export async function createDiscountCode(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { profile, broker, supabase } = await currentBroker();
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  const kind = form.get("kind") === "flat" ? "flat" : "percent";
  const raw = Number(form.get("amount"));
  if (!/^[A-Z0-9-]{3,24}$/.test(code)) return { error: "Codes are 3–24 letters, numbers or dashes." };
  if (!(raw > 0) || (kind === "percent" && raw > 100)) return { error: "Enter a valid amount." };
  const { error } = await supabase.from("discount_codes").insert({
    code,
    kind,
    amount: kind === "flat" ? dollars(raw) : Math.round(raw),
    created_by: profile.id,
    broker_id: broker.id,
  });
  if (error) return { error: error.code === "23505" ? "That code is taken." : error.message };
  revalidatePath("/dashboard/broker");
  return { ok: `Created ${code}` };
}

export async function toggleDiscountCode(form: FormData) {
  const { supabase } = await currentBroker();
  await supabase
    .from("discount_codes")
    .update({ active: form.get("active") === "true" })
    .eq("id", String(form.get("id")));
  revalidatePath("/dashboard/broker");
}

export async function uploadExternalCharter(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { profile, broker, supabase } = await currentBroker();
  const date = String(form.get("date") ?? "");
  const days = Math.max(1, Math.min(30, Number(form.get("days")) || 1));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Pick a date." };
  const startsAt = new Date(`${date}T00:00:00Z`);
  const { error } = await supabase.from("external_charters").insert({
    yacht_id: String(form.get("yacht_id")),
    broker_id: broker.id,
    starts_at: startsAt.toISOString(),
    ends_at: new Date(startsAt.getTime() + days * 86_400_000).toISOString(),
    note: String(form.get("note") ?? "") || null,
    created_by: profile.id,
  });
  if (error) return { error: error.message };
  // TODO(calendar): mirror to Google Calendar (see docs/ROADMAP.md).
  revalidatePath("/dashboard/broker");
  return { ok: "Dates blocked on the boat's calendar." };
}

/**
 * Broker-negotiated price: anywhere from list price down to the boat's
 * wholesale rate. Produces a Stripe payment link for the quoted amount.
 */
export async function createQuoteLink(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { broker } = await currentBroker();
  const db = createServiceClient();
  const { data: yacht } = await db
    .from("yachts")
    .select("id, name, charter_price, wholesale_rate")
    .eq("id", String(form.get("yacht_id")))
    .maybeSingle();
  if (!yacht?.charter_price || !yacht.wholesale_rate) return { error: "This boat has no wholesale rate set." };

  const quoted = dollars(Number(form.get("price")));
  const check = validateBrokerQuote(yacht.charter_price, yacht.wholesale_rate, quoted);
  if (!check.ok) {
    return {
      error:
        check.reason === "below_wholesale_floor"
          ? "That's below your floor for this boat."
          : check.reason === "above_list_price"
            ? "Quotes can't exceed the list price."
            : "Enter a valid price.",
    };
  }

  const description = `${yacht.name} charter — ${String(form.get("details") ?? "").slice(0, 200)}`.trim();
  const price = await stripe().prices.create({
    currency: "usd",
    unit_amount: quoted,
    product_data: { name: description },
  });
  const link = await stripe().paymentLinks.create({
    line_items: [{ price: price.id, quantity: 1 }],
    metadata: { broker_id: broker.id, yacht_id: yacht.id, kind: "negotiated_charter" },
  });
  await db.from("payment_links").insert({
    broker_id: broker.id,
    purpose: "negotiated_charter",
    description,
    amount: quoted,
    stripe_payment_link_id: link.id,
    url: link.url,
  });
  revalidatePath("/dashboard/broker");
  return { ok: link.url };
}
