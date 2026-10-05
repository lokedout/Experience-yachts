import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUnavailability, getYachtBySlug, listPlaces } from "@/lib/data/yachts";
import { LAUNCH_ADD_ONS } from "@/lib/domain/addons";
import { nearest } from "@/lib/domain/geo";
import { formatUsd } from "@/lib/domain/money";
import { absoluteUrl, jsonLd } from "@/lib/site";
import { BookingWidget } from "./booking-widget";

export async function generateMetadata({ params }: PageProps<"/yachts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const yacht = await getYachtBySlug(slug);
  if (!yacht) return { title: "Yacht not found" };
  const description =
    yacht.description?.slice(0, 155) ??
    `Charter ${yacht.name}${yacht.location ? ` from ${yacht.location}` : ""} in Miami.`;
  return {
    title: `${yacht.name} — Yacht Charter${yacht.location ? ` in ${yacht.location}` : ""}`,
    description,
    alternates: { canonical: `/yachts/${slug}` },
    openGraph: { title: yacht.name, description, images: yacht.photos.slice(0, 1) },
  };
}

function osmEmbed(lat: number, lng: number) {
  const d = 0.06; // roughly 3–4 nm each way, enough to see nearby sandbars
  const bbox = [lng - d, lat - d / 1.5, lng + d, lat + d / 1.5].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
}

/** Expands booked ranges to YYYY-MM-DD dates for the calendar/date picker. */
function bookedDates(ranges: { starts_at: string; ends_at: string }[]): string[] {
  const out = new Set<string>();
  for (const r of ranges) {
    for (let t = Date.parse(r.starts_at); t < Date.parse(r.ends_at); t += 86_400_000) {
      out.add(new Date(t).toISOString().slice(0, 10));
    }
  }
  return [...out].sort();
}

export default async function YachtPage({ params }: PageProps<"/yachts/[slug]">) {
  const { slug } = await params;
  const yacht = await getYachtBySlug(slug);
  if (!yacht) notFound();

  const [unavailable, places] = await Promise.all([getUnavailability(yacht.id), listPlaces()]);
  const dock = yacht.dock_lat != null && yacht.dock_lng != null ? { lat: yacht.dock_lat, lng: yacht.dock_lng } : null;
  const nearby = dock ? nearest(dock, places) : [];
  const booked = bookedDates(unavailable);

  return (
    <article className="mx-auto max-w-6xl px-4 pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Product",
            name: yacht.name,
            description: yacht.description ?? undefined,
            image: yacht.photos,
            url: absoluteUrl(`/yachts/${slug}`),
            category: "Yacht charter",
            ...(yacht.charter_price != null && {
              offers: {
                "@type": "Offer",
                priceCurrency: "USD",
                price: (yacht.charter_price / 100).toFixed(2),
                availability: "https://schema.org/InStock",
                url: absoluteUrl(`/yachts/${slug}`),
              },
            }),
          }),
        }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/fleet">Fleet</Link> / <span>{yacht.name}</span>
      </nav>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{yacht.name}</h1>
      <p className="mt-1 text-muted">
        {[yacht.length_ft && `${yacht.length_ft} ft`, yacht.capacity && `Up to ${yacht.capacity} guests`, yacht.location]
          .filter(Boolean)
          .join(" · ")}
      </p>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-10">
          {yacht.photos.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {yacht.photos.slice(0, 5).map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- photo hosts vary
                <img key={src} src={src} alt={`${yacht.name} photo ${i + 1}`} loading={i ? "lazy" : "eager"}
                  className={`w-full rounded-lg object-cover ${i === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"}`} />
              ))}
            </div>
          )}

          {yacht.description && (
            <section>
              <h2 className="text-xl font-semibold">About this boat</h2>
              <p className="mt-3 whitespace-pre-line">{yacht.description}</p>
            </section>
          )}

          {yacht.amenities.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">Amenities</h2>
              <ul className="mt-3 grid grid-cols-2 gap-1 text-sm">
                {yacht.amenities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-xl font-semibold">Where it docks</h2>
            {dock ? (
              <>
                <iframe title={`Map of ${yacht.name}'s dock`} src={osmEmbed(dock.lat, dock.lng)} loading="lazy"
                  className="mt-3 aspect-[16/10] w-full rounded-lg border border-line" />
                {nearby.length > 0 && (
                  <ul className="mt-4 space-y-1 text-sm">
                    {nearby.map((p) => (
                      <li key={p.id} className="flex justify-between gap-4">
                        <Link href={`/experiences#${p.slug}`} className="underline">{p.name}</Link>
                        <span className="text-muted">{p.distanceNm.toFixed(1)} nm</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="mt-3 text-muted">{yacht.location ?? "Miami"} — exact dock shared on booking.</p>
            )}
            <p className="mt-3 text-sm">
              Plan your day with our <Link href="/experiences" className="underline">Miami destinations guide</Link>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Availability</h2>
            {booked.length ? (
              <p className="mt-3 text-sm text-muted">
                Booked: {booked.slice(0, 30).map((d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric" })).join(", ")}
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">No upcoming dates booked — pick any day.</p>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          {yacht.charter_price != null ? (
            <>
              <p className="mb-3 text-lg">
                <span className="font-semibold">{formatUsd(yacht.charter_price)}</span>
                <span className="text-sm text-muted"> {yacht.gratuity_included ? "gratuity included" : "+ tax & gratuity"}</span>
              </p>
              <BookingWidget slug={slug} charterPrice={yacht.charter_price} gratuityIncluded={yacht.gratuity_included}
                addOns={LAUNCH_ADD_ONS} unavailableDates={booked} />
            </>
          ) : (
            <p className="rounded-xl border border-line p-5">Message us for pricing on this boat.</p>
          )}
        </aside>
      </div>
    </article>
  );
}
