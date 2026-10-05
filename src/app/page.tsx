import Link from "next/link";
import { EmptyState } from "@/components/site-chrome";
import { YachtGrid } from "@/components/yacht-card";
import { listFeaturedYachts, listYachts } from "@/lib/data/yachts";
import { SITE_NAME, SITE_URL, jsonLd } from "@/lib/site";

export default async function HomePage() {
  const [featured, preview] = await Promise.all([listFeaturedYachts(), listYachts({}, 6)]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: SITE_NAME,
            url: SITE_URL,
            areaServed: "Miami, FL",
          }),
        }}
      />
      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Miami yacht charters, booked in minutes.
          </h1>
          <p className="mt-4 max-w-xl text-muted">
            Sandbar days, sunset cruises, dock-and-dine and multi-day trips to the Bahamas and the Keys.
          </p>
          <form action="/fleet" className="mt-8 flex max-w-lg gap-2">
            <label htmlFor="hero-q" className="sr-only">
              Search yachts
            </label>
            <input
              id="hero-q"
              name="q"
              placeholder="Search yachts by name"
              className="flex-1 rounded-full border border-line bg-background px-5 py-3"
            />
            <button className="rounded-full bg-accent px-6 py-3 font-medium text-accent-ink">Search</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="mb-6 text-2xl font-semibold">Top boats</h2>
        {featured.length ? <YachtGrid yachts={featured} /> : <EmptyState>Pinned boats appear here.</EmptyState>}
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">The fleet</h2>
          <Link href="/fleet" className="text-sm underline">
            See all boats
          </Link>
        </div>
        {preview.length ? <YachtGrid yachts={preview} /> : <EmptyState>Connect Supabase to show the fleet.</EmptyState>}
      </section>
    </>
  );
}
