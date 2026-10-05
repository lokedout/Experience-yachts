import { EmptyState } from "@/components/site-chrome";
import { buttonClass, DashTitle, inputClass, Panel } from "@/components/dashboard";
import { requireRole } from "@/lib/auth";
import { formatUsd } from "@/lib/domain/money";
import { createClient } from "@/lib/supabase/server";
import { deleteOwnerYacht, saveOwnerYacht } from "./actions";

interface OwnerYacht {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
  length_ft: number | null;
  capacity: number | null;
  owner_rate: number | null;
  amenities: string[];
  photos: string[];
  is_published: boolean;
}

function YachtForm({ yacht }: { yacht?: OwnerYacht }) {
  return (
    <form action={saveOwnerYacht} className="grid gap-3 sm:grid-cols-2">
      {yacht && <input type="hidden" name="id" value={yacht.id} />}
      <input name="name" required defaultValue={yacht?.name} placeholder="Boat name" aria-label="Boat name" className={inputClass} />
      <input name="location" defaultValue={yacht?.location ?? ""} placeholder="Home dock (e.g. Coconut Grove)" aria-label="Location" className={inputClass} />
      <input name="length_ft" type="number" step="0.1" defaultValue={yacht?.length_ft ?? ""} placeholder="Length (ft)" aria-label="Length" className={inputClass} />
      <input name="capacity" type="number" defaultValue={yacht?.capacity ?? ""} placeholder="Guests" aria-label="Guests" className={inputClass} />
      <input name="owner_rate" type="number" defaultValue={yacht?.owner_rate != null ? yacht.owner_rate / 100 : ""} placeholder="Your rate ($)" aria-label="Your rate in dollars" className={inputClass} />
      <input name="amenities" defaultValue={yacht?.amenities.join(", ")} placeholder="Amenities, comma separated" aria-label="Amenities" className={inputClass} />
      <textarea name="description" defaultValue={yacht?.description ?? ""} placeholder="Description" aria-label="Description" rows={3} className={`${inputClass} sm:col-span-2`} />
      <textarea name="photos" defaultValue={yacht?.photos.join("\n")} placeholder="Photo URLs, one per line" aria-label="Photo URLs" rows={2} className={`${inputClass} sm:col-span-2`} />
      <button className={`${buttonClass} justify-self-start`}>{yacht ? "Save changes" : "Add boat"}</button>
    </form>
  );
}

export default async function OwnerDashboard() {
  const profile = await requireRole("owner");
  const supabase = await createClient();
  const [{ data: yachts }, { data: bookings }] = await Promise.all([
    supabase
      .from("yachts")
      .select("id, name, description, location, length_ft, capacity, owner_rate, amenities, photos, is_published")
      .eq("owner_id", profile.id)
      .order("name"),
    supabase
      .from("bookings")
      .select("id, charter_date, status, guests, owner_rate, yachts!inner(name, owner_id)")
      .eq("yachts.owner_id", profile.id)
      .gte("charter_date", new Date().toISOString().slice(0, 10))
      .order("charter_date"),
  ]);

  return (
    <>
      <DashTitle title="Your boats" subtitle="Edit listings and see incoming charters. Public pricing is set by Experience Yachts." />
      <Panel title="Incoming charters">
        {bookings?.length ? (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {(bookings as unknown as { id: string; charter_date: string; status: string; guests: number | null; owner_rate: number; yachts: { name: string } }[]).map((b) => (
              <li key={b.id} className="flex flex-wrap justify-between gap-2 p-4 text-sm">
                <span className="font-medium">{b.yachts.name}</span>
                <span>{b.charter_date}</span>
                <span className="text-muted">{b.guests ? `${b.guests} guests` : ""} {b.status.replace(/_/g, " ")}</span>
                <span>{formatUsd(b.owner_rate)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>No upcoming charters.</EmptyState>
        )}
      </Panel>
      {((yachts ?? []) as OwnerYacht[]).map((y) => (
        <Panel key={y.id} title={`${y.name}${y.is_published ? "" : " (in review)"}`}>
          <YachtForm yacht={y} />
          <form action={deleteOwnerYacht} className="mt-2">
            <input type="hidden" name="id" value={y.id} />
            <button className="text-sm text-red-600 underline">Remove listing</button>
          </form>
        </Panel>
      ))}
      <Panel title="Add a boat">
        <YachtForm />
      </Panel>
    </>
  );
}
