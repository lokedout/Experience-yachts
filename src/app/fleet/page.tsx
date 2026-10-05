import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/site-chrome";
import { YachtGrid } from "@/components/yacht-card";
import { listLocations, listYachts } from "@/lib/data/yachts";
import { dollars } from "@/lib/domain/money";

export const metadata: Metadata = {
  title: "Yacht Fleet",
  description: "Browse every yacht available to charter in Miami — filter by length, price and location.",
  alternates: { canonical: "/fleet" },
};

function num(value: string | string[] | undefined): number | undefined {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function str(value: string | string[] | undefined): string | undefined {
  const s = (Array.isArray(value) ? value[0] : value)?.trim();
  return s || undefined;
}

export default async function FleetPage({ searchParams }: PageProps<"/fleet">) {
  const sp = await searchParams;
  const filters = {
    q: str(sp.q),
    location: str(sp.location),
    minLength: num(sp.minLength),
    maxLength: num(sp.maxLength),
    maxPrice: num(sp.maxPrice) ? dollars(num(sp.maxPrice)!) : undefined,
  };
  const [yachts, locations] = await Promise.all([listYachts(filters), listLocations()]);

  return (
    <>
      <PageHeader title="The fleet" intro="Every boat we charter, in one place." />
      <div className="mx-auto max-w-6xl px-4">
        <form className="mb-8 grid gap-3 sm:grid-cols-5" role="search">
          <input name="q" defaultValue={filters.q} placeholder="Search" aria-label="Search"
            className="rounded-lg border border-line bg-background px-3 py-2 sm:col-span-2" />
          <select name="location" defaultValue={filters.location ?? ""} aria-label="Location"
            className="rounded-lg border border-line bg-background px-3 py-2">
            <option value="">Any location</option>
            {locations.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <input name="minLength" type="number" min={0} defaultValue={filters.minLength} placeholder="Min length (ft)"
            aria-label="Minimum length in feet" className="rounded-lg border border-line bg-background px-3 py-2" />
          <input name="maxPrice" type="number" min={0} defaultValue={sp.maxPrice as string | undefined}
            placeholder="Max price ($)" aria-label="Maximum price in dollars"
            className="rounded-lg border border-line bg-background px-3 py-2" />
          <button className="rounded-lg bg-accent px-4 py-2 font-medium text-accent-ink sm:col-span-5 sm:justify-self-start">
            Filter
          </button>
        </form>
        {yachts.length ? <YachtGrid yachts={yachts} /> : <EmptyState>No boats match those filters.</EmptyState>}
      </div>
    </>
  );
}
