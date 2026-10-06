import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, PageHeader, SampleDataNotice } from "@/components/site-chrome";
import { YachtGrid } from "@/components/yacht-card";
import { listLocations, listYachts, usingSampleData } from "@/lib/data/yachts";
import { dollars } from "@/lib/domain/money";

export const metadata: Metadata = {
  title: "Yacht Fleet",
  description: "Browse every yacht available to charter in Miami — filter by length, price, guests and location.",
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

const field = "mt-1.5 w-full rounded-xl border border-line bg-background px-3 py-2.5 text-sm";
const label = "block text-xs font-semibold uppercase tracking-wider text-muted";

export default async function FleetPage({ searchParams }: PageProps<"/fleet">) {
  const sp = await searchParams;
  const maxPriceDollars = num(sp.maxPrice);
  const filters = {
    q: str(sp.q),
    location: str(sp.location),
    minLength: num(sp.minLength),
    maxLength: num(sp.maxLength),
    minGuests: num(sp.guests),
    maxPrice: maxPriceDollars ? dollars(maxPriceDollars) : undefined,
  };
  const [yachts, locations] = await Promise.all([listYachts(filters), listLocations()]);
  const filtered = Object.values(filters).some((v) => v !== undefined);

  return (
    <>
      <PageHeader
        eyebrow="The fleet"
        title="Every boat, one place"
        intro="Captain and crew included on every charter. Filter by where you want to board, how many are coming and your budget."
      />
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
          <aside>
            <form className="space-y-5 rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24" role="search" aria-label="Filter boats">
              <label className="block">
                <span className={label}>Search</span>
                <input name="q" defaultValue={filters.q} placeholder="Boat name" className={field} />
              </label>
              <label className="block">
                <span className={label}>Location</span>
                <select name="location" defaultValue={filters.location ?? ""} className={field}>
                  <option value="">Anywhere in Miami</option>
                  {locations.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={label}>Guests</span>
                <input name="guests" type="number" min={1} defaultValue={filters.minGuests} placeholder="Any" className={field} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className={label}>Min ft</span>
                  <input name="minLength" type="number" min={0} defaultValue={filters.minLength} placeholder="Any" className={field} />
                </label>
                <label className="block">
                  <span className={label}>Max ft</span>
                  <input name="maxLength" type="number" min={0} defaultValue={filters.maxLength} placeholder="Any" className={field} />
                </label>
              </div>
              <label className="block">
                <span className={label}>Max price ($)</span>
                <input name="maxPrice" type="number" min={0} defaultValue={maxPriceDollars} placeholder="Any" className={field} />
              </label>
              <button className="w-full rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink">Show boats</button>
              {filtered && (
                <Link href="/fleet" className="block text-center text-sm text-muted underline">
                  Clear filters
                </Link>
              )}
            </form>
          </aside>
          <div>
            {usingSampleData && <SampleDataNotice />}
            <p className="mb-5 text-sm text-muted">
              {yachts.length} {yachts.length === 1 ? "boat" : "boats"}
              {filtered ? " match your filters" : ""}
            </p>
            {yachts.length ? <YachtGrid yachts={yachts} narrow /> : <EmptyState>No boats match those filters.</EmptyState>}
          </div>
        </div>
      </Container>
    </>
  );
}
