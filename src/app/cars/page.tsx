import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/site-chrome";
import { formatUsd } from "@/lib/domain/money";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Luxury & Exotic Car Rentals in Miami",
  description: "Exotic and luxury car rentals in Miami to pair with your yacht day.",
  alternates: { canonical: "/cars" },
};

export default async function CarsPage() {
  let cars: { id: string; name: string; description: string | null; photos: string[]; price: number | null; price_unit: string | null }[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.from("cars").select("id, name, description, photos, price, price_unit").order("name");
    cars = data ?? [];
  }
  return (
    <>
      <PageHeader eyebrow="Car rentals" variant={1} title="Luxury car rentals" intro="Arrive at the dock in style. Message us to reserve." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {cars.length === 0 && <EmptyState>Cars are added from the admin dashboard.</EmptyState>}
        {cars.map((c) => (
          <article key={c.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="aspect-[4/3] bg-sand">
              {c.photos[0] && (
                // eslint-disable-next-line @next/next/no-img-element -- uploaded photos
                <img src={c.photos[0]} alt={c.name} loading="lazy" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="p-4">
              <h2 className="font-medium">{c.name}</h2>
              {c.description && <p className="mt-1 text-sm text-muted">{c.description}</p>}
              {c.price != null && <p className="mt-2 text-sm font-semibold">{formatUsd(c.price)} / {c.price_unit ?? "day"}</p>}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
