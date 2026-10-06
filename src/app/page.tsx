import Link from "next/link";
import { SeaScene } from "@/components/art";
import { Container, EmptyState, SampleDataNotice, SectionHeading } from "@/components/site-chrome";
import { YachtGrid } from "@/components/yacht-card";
import { ACTIVITIES, DESTINATIONS, DOCK_AND_DINE, MULTI_DAY } from "@/content/experiences";
import { listFeaturedYachts, listLocations, listYachts, usingSampleData } from "@/lib/data/yachts";
import { SITE_NAME, SITE_URL, jsonLd } from "@/lib/site";

const PROMISES = [
  { title: "Captain & crew included", body: "Every charter comes with a licensed captain." },
  { title: "Docks across Miami", body: "Board in Miami Beach, North Miami, Coconut Grove or Fort Lauderdale." },
  { title: "Book online in minutes", body: "Reserve your date with a 50% deposit — no back-and-forth." },
  { title: "Tailored trips", body: "Multi-day trips, chefs aboard and events are quoted for you." },
];

const STEPS = [
  { n: "01", title: "Choose your boat", body: "Browse the fleet by size, price and where it docks." },
  { n: "02", title: "Pick a date & add-ons", body: "Add sound systems or a DJ, then pay your deposit securely." },
  { n: "03", title: "Get on the water", body: "Your agreement and invoice arrive by email. We handle catering and the rest." },
];

export default async function HomePage() {
  const [featured, preview, locations] = await Promise.all([listFeaturedYachts(), listYachts({}, 6), listLocations()]);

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

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <SeaScene variant={1} className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/70 via-navy/40 to-navy/90" />
        <Container className="pb-16 pt-20 sm:pb-24 sm:pt-32">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/80">Miami private yacht charters</p>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1.05] sm:text-7xl">
            Your day on the water starts here.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/85">
            Sandbar days, sunset cruises, dock-and-dine and trips to the Bahamas and the Keys — with captain and crew.
          </p>

          <form
            action="/fleet"
            className="mt-10 grid max-w-4xl gap-3 rounded-2xl bg-white/95 p-3 text-[#0f1b2d] shadow-2xl backdrop-blur sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:p-2"
            role="search"
            aria-label="Find a yacht"
          >
            <label className="rounded-xl px-4 py-2 hover:bg-black/5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#5b6676]">Where</span>
              <select name="location" className="w-full bg-transparent text-sm outline-none" defaultValue="">
                <option value="">Anywhere in Miami</option>
                {locations.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="rounded-xl px-4 py-2 hover:bg-black/5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#5b6676]">Guests</span>
              <input name="guests" type="number" min={1} max={13} placeholder="How many?" className="w-full bg-transparent text-sm outline-none" />
            </label>
            <label className="rounded-xl px-4 py-2 hover:bg-black/5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#5b6676]">Budget</span>
              <select name="maxPrice" className="w-full bg-transparent text-sm outline-none" defaultValue="">
                <option value="">Any budget</option>
                <option value="1500">Up to $1,500</option>
                <option value="3000">Up to $3,000</option>
                <option value="6000">Up to $6,000</option>
              </select>
            </label>
            <button className="rounded-xl bg-[#0b3d6b] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#082a4a]">
              Find a yacht
            </button>
          </form>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Popular experiences">
            {ACTIVITIES.slice(0, 6).map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/experiences#${a.slug}`}
                  className="rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm backdrop-blur transition hover:bg-white/20"
                >
                  {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Promises */}
      <section className="border-b border-line bg-surface">
        <Container className="grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p) => (
            <div key={p.title} className="flex gap-3">
              <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sea-foam text-ocean" aria-hidden="true">
                <svg viewBox="0 0 20 20" width="12" height="12" fill="currentColor"><path d="M7.5 13.5 4 10l-1.4 1.4 4.9 4.9L17.4 6.4 16 5z" /></svg>
              </span>
              <div>
                <h3 className="text-sm font-semibold">{p.title}</h3>
                <p className="mt-0.5 text-sm text-muted">{p.body}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      {/* Top boats */}
      <section className="py-20">
        <Container>
          <SectionHeading
            eyebrow="Hand-picked"
            title="Top boats this season"
            intro="Our favourite yachts right now — chosen by our team."
            action={{ href: "/fleet", label: "See the full fleet" }}
          />
          {usingSampleData && <SampleDataNotice />}
          {featured.length ? <YachtGrid yachts={featured.slice(0, 3)} /> : <EmptyState>Pinned boats appear here.</EmptyState>}
        </Container>
      </section>

      {/* How it works */}
      <section className="bg-sand py-20">
        <Container>
          <SectionHeading eyebrow="How it works" title="Booked in three steps" />
          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-2xl bg-surface p-7 shadow-sm">
                <span className="font-display text-4xl text-ocean">{s.n}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Fleet preview */}
      <section className="py-20">
        <Container>
          <SectionHeading
            eyebrow="The fleet"
            title="Find the right boat"
            intro="From nimble 38 ft center consoles to 100 ft superyachts."
            action={{ href: "/fleet", label: "Browse all boats" }}
          />
          {preview.length ? <YachtGrid yachts={preview} /> : <EmptyState>The fleet appears here.</EmptyState>}
        </Container>
      </section>

      {/* Experiences */}
      <section className="bg-surface py-20">
        <Container>
          <SectionHeading
            eyebrow="Experiences"
            title="More than a boat ride"
            action={{ href: "/experiences", label: "All experiences" }}
          />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ACTIVITIES.map((a, i) => (
              <li key={a.slug}>
                <Link
                  href={`/experiences#${a.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-2xl text-white"
                >
                  <SeaScene variant={i} boat={i % 2 === 0} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-2xl font-semibold">{a.title}</h3>
                    <p className="mt-1 text-sm text-white/80">{a.blurb}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Destinations */}
      <section className="py-20">
        <Container>
          <SectionHeading
            eyebrow="Destinations"
            title="Miami's best spots by boat"
            intro="Our guides to the sandbars and waterfront Miami — whether you charter with us or not."
            action={{ href: "/experiences#destinations", label: "Read the guides" }}
          />
          <div className="grid gap-6 lg:grid-cols-2">
            {DESTINATIONS.map((d, i) => (
              <Link
                key={d.slug}
                href={`/experiences#${d.slug}`}
                className="group relative block aspect-[16/9] overflow-hidden rounded-3xl text-white"
              >
                <SeaScene variant={2 + i} boat={false} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <h3 className="font-display text-3xl font-semibold">{d.name}</h3>
                  <p className="mt-2 max-w-md text-white/85">{d.summary}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-line bg-surface p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold">Dock &amp; dine</h3>
                <p className="mt-1 text-muted">Waterfront restaurants with their own docks — pull up by boat for lunch.</p>
              </div>
              <Link href="/experiences#dining" className="text-sm font-medium text-ocean hover:underline">
                See all restaurants →
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {DOCK_AND_DINE.map((r) => (
                <li key={r} className="rounded-full bg-sand px-4 py-2 text-sm">
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Multi-day */}
      <section className="relative isolate overflow-hidden bg-navy py-20 text-white">
        <SeaScene variant={3} boat={false} className="absolute inset-0 -z-10 h-full w-full opacity-50" />
        <div className="absolute inset-0 -z-10 bg-navy/60" />
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Multi-day charters</p>
          <h2 className="mt-1 max-w-2xl text-4xl font-semibold">Stay out longer.</h2>
          <p className="mt-3 max-w-xl text-white/80">
            Sleep aboard around Miami or cross to the Bahamas and the Keys. Pick an itinerary and we&apos;ll send you a
            custom quote.
          </p>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {MULTI_DAY.map((m) => (
              <li key={m.slug} className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
                <h3 className="font-display text-2xl font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm text-white/80">{m.blurb}</p>
                <Link href={`/contact?topic=multi_day&trip=${m.slug}`} className="mt-5 inline-block text-sm font-semibold underline">
                  Request a quote
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Extras */}
      <section className="py-20">
        <Container>
          <SectionHeading eyebrow="Make it yours" title="Everything for the perfect day" />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { href: "/experiences#audio-dj", title: "Sound & DJ", body: "Pro audio packages from $1,000 and DJs from $100/hr — add them at checkout." },
              { href: "/catering", title: "Catering & drinks", body: "Cheese and sushi platters, drinks packages and grocery stocking." },
              { href: "/experiences#chef-dining", title: "Chef aboard", body: "A live sushi bar or oyster station, set up on deck." },
            ].map((x, i) => (
              <Link key={x.title} href={x.href} className="group overflow-hidden rounded-2xl border border-line bg-surface transition hover:shadow-xl">
                <div className="aspect-[16/9] overflow-hidden">
                  <SeaScene variant={i + 1} boat={i !== 1} className="h-full w-full transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-xl font-semibold">{x.title}</h3>
                  <p className="mt-2 text-sm text-muted">{x.body}</p>
                </div>
              </Link>
            ))}
          </div>

          <Link
            href="/cars"
            className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-sand p-8 sm:flex-row sm:items-center"
          >
            <div>
              <h3 className="font-display text-2xl font-semibold">Arrive in style</h3>
              <p className="mt-1 text-muted">Exotic and luxury car rentals to pair with your yacht day.</p>
            </div>
            <span className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink">See the cars</span>
          </Link>
        </Container>
      </section>

      {/* Final CTA */}
      <section>
        <Container>
          <div className="relative isolate overflow-hidden rounded-3xl bg-navy px-8 py-16 text-center text-white sm:px-16">
            <SeaScene variant={0} boat={false} className="absolute inset-0 -z-10 h-full w-full opacity-40" />
            <div className="absolute inset-0 -z-10 bg-navy/40" />
            <h2 className="text-4xl font-semibold">Ready when you are.</h2>
            <p className="mx-auto mt-3 max-w-lg text-white/80">
              Book a boat online now, or tell us what you have in mind and we&apos;ll plan it with you.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/fleet" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0b3d6b]">
                Browse the fleet
              </Link>
              <Link href="/contact" className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold">
                Plan a custom trip
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
