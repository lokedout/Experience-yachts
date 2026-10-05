import { EmptyState } from "@/components/site-chrome";
import { DashTitle, Panel, Stat } from "@/components/dashboard";
import { requireRole } from "@/lib/auth";
import { formatUsd } from "@/lib/domain/money";
import { createClient } from "@/lib/supabase/server";
import { toggleDiscountCode } from "./actions";
import { DiscountForm, ExternalCharterForm, QuoteForm } from "./forms";

const TYPE_LABEL = {
  margin_percent: (rate: number) => `${rate}% of margin`,
  flat_fee: (rate: number) => `${formatUsd(rate)} per booking`,
  markup_on_owner_rate: () => "Your markup over the owner rate",
} as const;

export default async function BrokerDashboard() {
  const profile = await requireRole("broker");
  const supabase = await createClient();
  const { data: broker } = await supabase
    .from("brokers")
    .select("id, display_name, commission_type, rate, approved, referral_slug")
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!broker) {
    return (
      <>
        <DashTitle title="Broker dashboard" />
        <EmptyState>Your broker profile hasn&apos;t been set up yet. Experience Yachts will set your rate.</EmptyState>
      </>
    );
  }

  const [{ data: bookings }, { data: codes }, { data: boats }, { data: external }] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, charter_date, status, charged_price, listing_broker_id, listing_broker_payout, referring_broker_payout, yachts_public:yacht_id(name)")
      .or(`listing_broker_id.eq.${broker.id},referring_broker_id.eq.${broker.id}`)
      .order("charter_date", { ascending: false }),
    supabase.from("discount_codes").select("id, code, kind, amount, active").eq("broker_id", broker.id).order("created_at"),
    supabase.from("yachts_public").select("id, name").order("name"),
    supabase
      .from("external_charters")
      .select("id, starts_at, ends_at, note, yachts_public:yacht_id(name)")
      .eq("broker_id", broker.id)
      .gte("ends_at", new Date().toISOString())
      .order("starts_at"),
  ]);

  type B = { id: string; charter_date: string; status: string; charged_price: number; listing_broker_id: string | null; listing_broker_payout: number; referring_broker_payout: number; yachts_public: { name: string } | null };
  const rows = ((bookings ?? []) as unknown as B[]).map((b) => ({
    ...b,
    payout: b.listing_broker_id === broker.id ? b.listing_broker_payout : b.referring_broker_payout,
  }));
  const earned = rows.filter((b) => !["cancelled", "refunded", "pending"].includes(b.status)).reduce((s, b) => s + b.payout, 0);

  return (
    <>
      <DashTitle title={broker.display_name} subtitle={broker.approved ? undefined : "Awaiting approval"} />
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <Stat label="Commission earned" value={formatUsd(earned)} />
        <Stat label="Charters" value={rows.length} />
        <Stat label="Your rate" value={TYPE_LABEL[broker.commission_type as keyof typeof TYPE_LABEL](Number(broker.rate))} />
      </div>
      {broker.referral_slug && (
        <p className="mb-10 text-sm text-muted">
          Your referral link: <code>?ref={broker.referral_slug}</code> on any page — bookings through it credit you.
        </p>
      )}

      <Panel title="Send a client a quote">
        <QuoteForm boats={boats ?? []} />
      </Panel>

      <Panel title="Client charters">
        {rows.length ? (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {rows.map((b) => (
              <li key={b.id} className="flex flex-wrap justify-between gap-2 p-4 text-sm">
                <span className="font-medium">{b.yachts_public?.name}</span>
                <span>{b.charter_date}</span>
                <span className="text-muted">{b.listing_broker_id === broker.id ? "listing" : "referral"} · {b.status.replace(/_/g, " ")}</span>
                <span>{formatUsd(b.charged_price)} → <strong>{formatUsd(b.payout)}</strong></span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>No charters yet.</EmptyState>
        )}
      </Panel>

      <Panel title="Block dates for an off-site charter">
        <ExternalCharterForm boats={boats ?? []} />
        {external?.length ? (
          <ul className="mt-4 space-y-1 text-sm">
            {(external as unknown as { id: string; starts_at: string; ends_at: string; note: string | null; yachts_public: { name: string } | null }[]).map((e) => (
              <li key={e.id}>
                {e.yachts_public?.name}: {e.starts_at.slice(0, 10)} → {e.ends_at.slice(0, 10)} {e.note && <span className="text-muted">({e.note})</span>}
              </li>
            ))}
          </ul>
        ) : null}
      </Panel>

      <Panel title="Your discount codes">
        <DiscountForm />
        {codes?.length ? (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
            {codes.map((c) => (
              <li key={c.id} className="flex items-center justify-between p-3 text-sm">
                <span>
                  <code className="font-medium">{c.code}</code> · {c.kind === "percent" ? `${c.amount}%` : formatUsd(c.amount)} off
                </span>
                <form action={toggleDiscountCode}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="active" value={String(!c.active)} />
                  <button className="underline">{c.active ? "Deactivate" : "Activate"}</button>
                </form>
              </li>
            ))}
          </ul>
        ) : null}
      </Panel>
    </>
  );
}
