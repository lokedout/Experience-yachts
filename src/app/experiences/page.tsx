import type { Metadata } from "next";
import Link from "next/link";
import { SeaScene } from "@/components/art";
import { Container, PageHeader } from "@/components/site-chrome";
import { ACTIVITIES, CHEF_DINING, DESTINATIONS, DOCK_AND_DINE, MULTI_DAY } from "@/content/experiences";
import { LAUNCH_ADD_ONS } from "@/lib/domain/addons";
import { formatUsd } from "@/lib/domain/money";

export const metadata: Metadata = {
  title: "Miami Boat Experiences & Destinations Guide",
  description:
    "A guide to Miami on the water: sandbars, dock-and-dine restaurants, fishing, wakeboarding, e-foiling, overnight and multi-day charters to the Bahamas and Keys.",
  alternates: { canonical: "/experiences" },
};

const SECTIONS = [
  { id: "activities", label: "Activities" },
  { id: "destinations", label: "Destinations" },
  { id: "dining", label: "Dock & dine" },
  { id: "multi-day", label: "Multi-day" },
  { id: "chef-dining", label: "Chef aboard" },
  { id: "audio-dj", label: "Audio & DJ" },
];

function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ocean">{eyebrow}</p>
      <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">{title}</h2>
      {intro && <p className="mt-3 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default function ExperiencesPage() {
  return (
    <>
      <PageHeader
        eyebrow="The Miami guide"
        title="Experiences & destinations"
        intro="Everything there is to do on the water in Miami — whether you charter with us or not."
        variant={2}
      />

      <nav aria-label="On this page" className="sticky top-16 z-30 border-b border-line bg-background/95 backdrop-blur">
        <Container className="flex gap-6 overflow-x-auto py-3 text-sm">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap text-muted hover:text-foreground">
              {s.label}
            </a>
          ))}
        </Container>
      </nav>

      <Container className="divide-y divide-line">
        <Section id="activities" eyebrow="By activity" title="Things to do on the water">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ACTIVITIES.map((a, i) => (
              <li key={a.slug} id={a.slug} className="scroll-mt-32 overflow-hidden rounded-2xl border border-line bg-surface">
                <div className="aspect-[16/10]">
                  <SeaScene variant={i} boat={i % 2 === 0} className="h-full w-full" />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-semibold">{a.title}</h3>
                  <p className="mt-1 text-sm text-muted">{a.blurb}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="destinations"
          eyebrow="By destination"
          title="Sandbars & destinations"
          intro="Mini itinerary guides: what it is, what to do there and how to get there."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            {DESTINATIONS.map((d, i) => (
              <article key={d.slug} id={d.slug} className="scroll-mt-32 overflow-hidden rounded-3xl border border-line bg-surface">
                <div className="aspect-[16/9]">
                  <SeaScene variant={2 + i} boat={false} className="h-full w-full" label={d.name} />
                </div>
                <div className="p-7">
                  <h3 className="font-display text-2xl font-semibold">{d.name}</h3>
                  <p className="mt-2 text-muted">{d.summary}</p>
                  <Link href="/fleet" className="mt-4 inline-block text-sm font-medium text-ocean hover:underline">
                    Find a boat nearby →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="dining" eyebrow="Dock & dine" title="Restaurants you can reach by boat" intro="Every restaurant here has its own dock — pull up for lunch or dinner.">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {DOCK_AND_DINE.map((r) => (
              <li key={r} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand font-display font-semibold">
                  {r[0]}
                </span>
                <span className="font-medium">{r}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="multi-day" eyebrow="Multi-day" title="Stay out longer" intro="Quoted per request: pick an itinerary and we'll send a custom quote.">
          <ul className="grid gap-6 md:grid-cols-3">
            {MULTI_DAY.map((m, i) => (
              <li key={m.slug} id={m.slug} className="scroll-mt-32 overflow-hidden rounded-2xl border border-line bg-surface">
                <div className="aspect-[16/10]">
                  <SeaScene variant={i + 1} className="h-full w-full" />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-xl font-semibold">{m.title}</h3>
                  <p className="mt-1 text-sm text-muted">{m.blurb}</p>
                  <Link href={`/contact?topic=multi_day&trip=${m.slug}`} className="mt-4 inline-block text-sm font-medium text-ocean hover:underline">
                    Request a quote →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="chef-dining" eyebrow="Chef aboard" title="Dining prepared on deck" intro="A chef comes aboard for a live setup. Quoted case by case.">
          <div className="grid gap-6 md:grid-cols-[1fr_1fr_auto] md:items-stretch">
            {CHEF_DINING.map((c) => (
              <div key={c.title} className="rounded-2xl bg-sand p-7">
                <h3 className="font-display text-xl font-semibold">{c.title}</h3>
                <p className="mt-2 text-muted">{c.blurb}</p>
              </div>
            ))}
            <Link
              href="/contact?topic=chef_dining"
              className="flex items-center justify-center rounded-2xl bg-accent px-8 py-6 text-sm font-medium text-accent-ink"
            >
              Ask about a chef
            </Link>
          </div>
        </Section>

        <Section id="audio-dj" eyebrow="Audio & DJ" title="Turn it up" intro="Add these at checkout when you book a boat.">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {LAUNCH_ADD_ONS.map((a) => (
              <li key={a.slug} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
                <h3 className="font-semibold">{a.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted">{a.description}</p>
                <p className="mt-4 font-display text-2xl font-semibold">
                  {a.unit === "hour" ? <span className="text-sm font-normal text-muted">from </span> : null}
                  {formatUsd(a.unitPrice)}
                  {a.unit === "hour" ? <span className="text-sm font-normal text-muted">/hr</span> : null}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      </Container>
    </>
  );
}
