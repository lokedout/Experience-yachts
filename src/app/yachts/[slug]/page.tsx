import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SeaScene } from "@/components/art";
import { Container, SampleDataNotice } from "@/components/site-chrome";
import { artVariant, YachtImage } from "@/components/yacht-card";
import { getUnavailability, getYachtBySlug, listPlaces, usingSampleData } from "@/lib/data/yachts";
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
    ...(usingSampleData && { robots: { index: false, follow: false } }),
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
    <article>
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
      <Container className="pt-6">
        {usingSampleData && <SampleDataNotice />}
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/fleet" className="hover:underline">Fleet</Link> <span aria-hidden="true">/</span> <span>{yacht.name}</span>
        </nav>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl font-semibold sm:text-5xl">{yacht.name}</h1>
            <p className="mt-2 text-muted">{yacht.location ? `Docks in ${yacht.location}, Miami` : "Miami"}</p>
          </div>
          {yacht.charter_price != null && (
            <div className="flex items-center gap-4">
              <p className="text-lg">
                From <span className="font-display text-3xl font-semibold">{formatUsd(yacht.charter_price)}</span>
              </p>
              <a href="#book" className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink lg:hidden">
                Book this boat
              </a>
            </div>
          )}
        </div>

        <div className="mt-6 grid h-[280px] gap-2 overflow-hidden rounded-3xl sm:h-[440px] sm:grid-cols-4 sm:grid-rows-2">
          <div className="sm:col-span-2 sm:row-span-2">
            <YachtImage yacht={yacht} eager />
          </div>
          {[1, 2, 3, 4].map((i) =>
            yacht.photos[i] ? (
              // eslint-disable-next-line @next/next/no-img-element -- photo hosts vary
              <img key={i} src={yacht.photos[i]} alt={`${yacht.name} photo ${i + 1}`} loading="lazy" className="hidden h-full w-full object-cover sm:block" />
            ) : (
              <SeaScene key={i} variant={artVariant(yacht.id) + i} boat={i % 2 === 0} className="hidden h-full w-full sm:block" />
            ),
          )}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {[
            ["Length", yacht.length_ft ? `${yacht.length_ft} ft` : "—"],
            ["Guests", yacht.capacity ? `Up to ${yacht.capacity}` : "—"],
            ["Dock", yacht.location ?? "Miami"],
            ["Gratuity", yacht.gratuity_included ? "Included" : "15% added"],
          ].map(([k, v]) => (
            <div key={k} className="bg-surface p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</dt>
              <dd className="mt-1 font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0 space-y-10">
          {yacht.description && (
            <section>
              <h2 className="text-2xl font-semibold">About this boat</h2>
              <p className="mt-3 whitespace-pre-line">{yacht.description}</p>
            </section>
          )}

          {yacht.amenities.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">Amenities</h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {yacht.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-ocean" aria-hidden="true" />
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-2xl font-semibold">Where it docks</h2>
            {dock ? (
              <>
                <iframe title={`Map of ${yacht.name}'s dock`} src={osmEmbed(dock.lat, dock.lng)} loading="lazy"
                  className="mt-4 aspect-[16/10] w-full rounded-2xl border border-line bg-sea-foam" />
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
            <h2 className="text-2xl font-semibold">Availability</h2>
            {booked.length ? (
              <p className="mt-3 text-sm text-muted">
                Booked: {booked.slice(0, 30).map((d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric" })).join(", ")}
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">No upcoming dates booked — pick any day.</p>
            )}
          </section>
        </div>

        <aside id="book" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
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
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p>Pricing for this boat is quoted on request.</p>
              <Link href="/contact" className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink">
                Request a quote
              </Link>
            </div>
          )}
        </aside>
      </div>
      </Container>
    </article>
  );
}
