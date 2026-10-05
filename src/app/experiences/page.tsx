import type { Metadata } from "next";
import { PageHeader } from "@/components/site-chrome";
import { ACTIVITIES, CHEF_DINING, DESTINATIONS, DOCK_AND_DINE, MULTI_DAY } from "@/content/experiences";
import { LAUNCH_ADD_ONS } from "@/lib/domain/addons";
import { formatUsd } from "@/lib/domain/money";

export const metadata: Metadata = {
  title: "Miami Boat Experiences & Destinations Guide",
  description:
    "A guide to Miami on the water: sandbars, dock-and-dine restaurants, fishing, wakeboarding, e-foiling, overnight and multi-day charters to the Bahamas and Keys.",
  alternates: { canonical: "/experiences" },
};

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-line pt-10">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function ExperiencesPage() {
  return (
    <>
      <PageHeader
        title="Experiences & destinations"
        intro="Everything there is to do on the water in Miami — whether you charter with us or not."
      />
      <div className="mx-auto max-w-6xl space-y-14 px-4">
        <Section id="activities" title="By activity">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ACTIVITIES.map((a) => (
              <li key={a.slug} id={a.slug} className="rounded-xl border border-line p-4">
                <h3 className="font-medium">{a.title}</h3>
                <p className="mt-1 text-sm text-muted">{a.blurb}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="destinations" title="By destination" intro="Mini itinerary guides: what it is, what to do, how to get there.">
          <ul className="grid gap-4 sm:grid-cols-2">
            {DESTINATIONS.map((d) => (
              <li key={d.slug} id={d.slug} className="rounded-xl border border-line p-4">
                <h3 className="font-medium">{d.name}</h3>
                <p className="mt-1 text-sm text-muted">{d.summary}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="dining" title="Dining on the water" intro="Waterfront restaurants with their own docks — pull up by boat.">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {DOCK_AND_DINE.map((r) => (
              <li key={r} className="rounded-lg bg-sand px-3 py-2 text-sm">{r}</li>
            ))}
          </ul>
        </Section>

        <Section id="multi-day" title="Multi-day charters" intro="Quoted per request: pick an itinerary and we'll send a custom quote.">
          <ul className="grid gap-4 sm:grid-cols-3">
            {MULTI_DAY.map((m) => (
              <li key={m.slug} id={m.slug} className="rounded-xl border border-line p-4">
                <h3 className="font-medium">{m.title}</h3>
                <p className="mt-1 text-sm text-muted">{m.blurb}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="chef-dining" title="Chef dining aboard" intro="A chef comes aboard for a live setup. Quoted case by case.">
          <ul className="grid gap-4 sm:grid-cols-2">
            {CHEF_DINING.map((c) => (
              <li key={c.title} className="rounded-xl border border-line p-4">
                <h3 className="font-medium">{c.title}</h3>
                <p className="mt-1 text-sm text-muted">{c.blurb}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="audio-dj" title="Audio package & DJ" intro="Add these at checkout when you book a boat.">
          <ul className="divide-y divide-line rounded-xl border border-line">
            {LAUNCH_ADD_ONS.map((a) => (
              <li key={a.slug} className="flex justify-between gap-4 p-4 text-sm">
                <span>
                  <span className="font-medium">{a.name}</span> — {a.description}
                </span>
                <span className="whitespace-nowrap">
                  {a.unit === "hour" ? "from " : ""}
                  {formatUsd(a.unitPrice)}
                  {a.unit === "hour" ? "/hr" : ""}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}
