import { buttonClass, DashTitle, inputClass, Panel, Stat } from "@/components/dashboard";
import { requireRole } from "@/lib/auth";
import { formatUsd } from "@/lib/domain/money";
import { createClient } from "@/lib/supabase/server";
import { saveBroker, saveYachtPricing, setUserRole, toggleAnyDiscountCode } from "./actions";

const dollarsOf = (c: number | null) => (c == null ? "" : c / 100);

export default async function AdminDashboard() {
  await requireRole("admin");
  const supabase = await createClient();

  const [{ data: yachts }, { data: brokers }, { data: signups }, { data: codes }, { count: chatCount }, { data: bookings }] =
    await Promise.all([
      supabase
        .from("yachts")
        .select("id, name, slug, owner_rate, charter_price, wholesale_rate, gratuity_included, is_featured, featured_rank, is_published")
        .order("is_featured", { ascending: false })
        .order("featured_rank", { ascending: true, nullsFirst: false })
        .order("name"),
      supabase.from("brokers").select("id, display_name, commission_type, rate, approved, wholesale_access, referral_slug").order("display_name"),
      supabase.from("profiles").select("id, full_name, role, created_at").order("created_at", { ascending: false }).limit(25),
      supabase.from("discount_codes").select("id, code, kind, amount, active, brokers(display_name)").order("created_at", { ascending: false }),
      supabase.from("chat_sessions").select("id", { count: "exact", head: true }),
      supabase.from("bookings").select("total, status").neq("status", "cancelled"),
    ]);

  const revenue = (bookings ?? []).filter((b) => b.status !== "pending").reduce((s, b) => s + b.total, 0);

  return (
    <>
      <DashTitle title="Admin" />
      <div className="mb-10 grid gap-4 sm:grid-cols-4">
        <Stat label="Boats" value={yachts?.length ?? 0} />
        <Stat label="Brokers" value={brokers?.length ?? 0} />
        <Stat label="Booked revenue" value={formatUsd(revenue)} />
        <Stat label="Chat conversations" value={chatCount ?? 0} />
      </div>

      <Panel title="Brokers & rates">
        <div className="space-y-3">
          {brokers?.map((b) => (
            <form key={b.id} action={saveBroker} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 text-sm">
              <input type="hidden" name="id" value={b.id} />
              <span className="w-40 font-medium">{b.display_name}</span>
              <select name="commission_type" defaultValue={b.commission_type} aria-label="Commission type" className={inputClass}>
                <option value="margin_percent">% of margin</option>
                <option value="flat_fee">Flat fee ($)</option>
                <option value="markup_on_owner_rate">Markup on owner rate</option>
              </select>
              <input name="rate" type="number" step="0.01" aria-label="Rate"
                defaultValue={b.commission_type === "flat_fee" ? Number(b.rate) / 100 : Number(b.rate)} className={`${inputClass} w-24`} />
              <input name="referral_slug" defaultValue={b.referral_slug ?? ""} placeholder="ref slug" aria-label="Referral slug" className={`${inputClass} w-28`} />
              <label className="flex items-center gap-1"><input type="checkbox" name="approved" defaultChecked={b.approved} /> Approved</label>
              <label className="flex items-center gap-1"><input type="checkbox" name="wholesale_access" defaultChecked={b.wholesale_access} /> Wholesale page</label>
              <button className={buttonClass}>Save</button>
            </form>
          ))}
        </div>
      </Panel>

      <Panel title="Boats: pricing & top boats">
        <p className="mb-3 text-sm text-muted">Set a rank to pin a boat to the landing page&apos;s top boats (1 = first). Clear it to unpin.</p>
        <div className="space-y-3">
          {yachts?.map((y) => (
            <form key={y.id} action={saveYachtPricing} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 text-sm">
              <input type="hidden" name="id" value={y.id} />
              <span className="w-44 font-medium">{y.name}</span>
              <label>Owner $<input name="owner_rate" type="number" defaultValue={dollarsOf(y.owner_rate)} className={`${inputClass} ml-1 w-24`} /></label>
              <label>Wholesale $<input name="wholesale_rate" type="number" defaultValue={dollarsOf(y.wholesale_rate)} className={`${inputClass} ml-1 w-24`} /></label>
              <label>Charter $<input name="charter_price" type="number" defaultValue={dollarsOf(y.charter_price)} className={`${inputClass} ml-1 w-24`} /></label>
              <label>Rank<input name="featured_rank" type="number" min={1} defaultValue={y.featured_rank ?? ""} className={`${inputClass} ml-1 w-16`} /></label>
              <label className="flex items-center gap-1"><input type="checkbox" name="gratuity_included" defaultChecked={y.gratuity_included} /> Gratuity incl.</label>
              <label className="flex items-center gap-1"><input type="checkbox" name="is_published" defaultChecked={y.is_published} /> Live</label>
              <button className={buttonClass}>Save</button>
            </form>
          ))}
        </div>
      </Panel>

      <Panel title="New signups">
        <ul className="divide-y divide-line rounded-xl border border-line">
          {signups?.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span>{p.full_name ?? p.id.slice(0, 8)} <span className="text-muted">· {new Date(p.created_at).toLocaleDateString()}</span></span>
              <form action={setUserRole} className="flex gap-2">
                <input type="hidden" name="user_id" value={p.id} />
                <input type="hidden" name="name" value={p.full_name ?? ""} />
                <select name="role" defaultValue={p.role} aria-label="Role" className={inputClass}>
                  <option>customer</option><option>owner</option><option>broker</option><option>admin</option>
                </select>
                <button className="underline">Set role</button>
              </form>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="All discount codes">
        <ul className="divide-y divide-line rounded-xl border border-line">
          {(codes as unknown as { id: string; code: string; kind: string; amount: number; active: boolean; brokers: { display_name: string } | null }[] | null)?.map((c) => (
            <li key={c.id} className="flex items-center justify-between p-3 text-sm">
              <span>
                <code className="font-medium">{c.code}</code> · {c.kind === "percent" ? `${c.amount}%` : formatUsd(c.amount)} off ·{" "}
                <span className="text-muted">{c.brokers?.display_name ?? "Josh"}</span>
              </span>
              <form action={toggleAnyDiscountCode}>
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="active" value={String(!c.active)} />
                <button className="underline">{c.active ? "Deactivate" : "Activate"}</button>
              </form>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
