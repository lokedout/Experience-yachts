import Link from "next/link";
import { EmptyState } from "@/components/site-chrome";
import { DashTitle, Panel, Stat } from "@/components/dashboard";
import { requireRole } from "@/lib/auth";
import { formatUsd } from "@/lib/domain/money";
import { createClient } from "@/lib/supabase/server";

type Joined = { name: string; slug?: string | null } | null;
type BookingRow = { id: string; charter_date: string; status: string; total: number; balance_due: number; yachts_public: Joined };

function BookingList({ items }: { items: BookingRow[] }) {
  return items.length ? (
    <ul className="divide-y divide-line rounded-xl border border-line">
      {items.map((b) => (
        <li key={b.id} className="flex flex-wrap justify-between gap-2 p-4 text-sm">
          <span className="font-medium">{b.yachts_public?.name}</span>
          <span>{new Date(`${b.charter_date}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "medium" })}</span>
          <span className="text-muted">{b.status.replace(/_/g, " ")}</span>
          <span>{formatUsd(b.total)}{b.balance_due > 0 && b.status === "deposit_paid" ? ` · ${formatUsd(b.balance_due)} due` : ""}</span>
        </li>
      ))}
    </ul>
  ) : (
    <EmptyState>Nothing here yet.</EmptyState>
  );
}

export default async function CustomerDashboard() {
  const profile = await requireRole("customer");
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const [{ data: bookings }, { data: favorites }, { data: credits }, { data: codes }] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, charter_date, status, total, balance_due, deposit_paid, yachts_public:yacht_id(name, slug)")
      .eq("customer_id", profile.id)
      .order("charter_date"),
    supabase.from("favorites").select("yacht_id, yachts_public:yacht_id(name, slug)").eq("user_id", profile.id),
    supabase.from("referral_credits").select("amount, yacht_id, yachts_public:yacht_id(name)").eq("referrer_id", profile.id),
    supabase.from("referral_codes").select("code, yachts_public:yacht_id(name)").eq("referrer_id", profile.id),
  ]);

  const all = (bookings ?? []) as unknown as BookingRow[];
  const upcoming = all.filter((b) => b.charter_date >= today);
  const past = all.filter((b) => b.charter_date < today).reverse();

  const creditByBoat = new Map<string, { name: string; amount: number; referrals: number }>();
  for (const c of (credits ?? []) as unknown as { amount: number; yacht_id: string; yachts_public: Joined }[]) {
    const entry = creditByBoat.get(c.yacht_id) ?? { name: c.yachts_public?.name ?? "Boat", amount: 0, referrals: 0 };
    entry.amount += c.amount;
    entry.referrals += 1;
    creditByBoat.set(c.yacht_id, entry);
  }

  return (
    <>
      <DashTitle title={`Welcome${profile.fullName ? `, ${profile.fullName}` : ""}`} />
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <Stat label="Upcoming charters" value={upcoming.length} />
        <Stat label="Saved boats" value={favorites?.length ?? 0} />
        <Stat label="Referral credit" value={formatUsd([...creditByBoat.values()].reduce((s, c) => s + c.amount, 0))} />
      </div>
      <Panel title="Upcoming bookings"><BookingList items={upcoming} /></Panel>
      <Panel title="Past bookings"><BookingList items={past} /></Panel>
      <Panel title="Saved boats">
        {favorites?.length ? (
          <ul className="flex flex-wrap gap-2">
            {(favorites as unknown as { yacht_id: string; yachts_public: Joined }[]).map((f) => (
              <li key={f.yacht_id}>
                <Link href={`/yachts/${f.yachts_public?.slug}`} className="rounded-full border border-line px-3 py-1 text-sm">
                  {f.yachts_public?.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>Save boats from the fleet to see them here.</EmptyState>
        )}
      </Panel>
      <Panel title="Referral credit by boat">
        {creditByBoat.size ? (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {[...creditByBoat.entries()].map(([id, c]) => (
              <li key={id} className="flex justify-between p-4 text-sm">
                <span>{c.name} <span className="text-muted">· {c.referrals} referral{c.referrals === 1 ? "" : "s"}</span></span>
                <span className="font-medium">{formatUsd(c.amount)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>Share a boat&apos;s referral code with friends to earn credit on that boat.</EmptyState>
        )}
        {codes?.length ? (
          <p className="mt-3 text-sm text-muted">
            Your codes: {(codes as unknown as { code: string; yachts_public: Joined }[]).map((c) => `${c.code} (${c.yachts_public?.name})`).join(", ")}
          </p>
        ) : null}
      </Panel>
    </>
  );
}
