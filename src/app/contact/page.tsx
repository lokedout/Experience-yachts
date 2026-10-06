import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/site-chrome";
import { MULTI_DAY } from "@/content/experiences";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact & Custom Quotes",
  description: "Plan a custom yacht charter in Miami — multi-day trips, chefs aboard, events and catering.",
  alternates: { canonical: "/contact" },
};

const TOPICS = ["general", "multi_day", "chef_dining", "catering", "drinks"];

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const sp = await searchParams;
  const topic = typeof sp.topic === "string" && TOPICS.includes(sp.topic) ? sp.topic : "general";
  const trip = MULTI_DAY.find((m) => m.slug === sp.trip);

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's plan your trip"
        intro="Multi-day trips, chefs aboard, events and catering are quoted for you. Tell us what you have in mind."
        variant={2}
      />
      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        <ContactForm topic={topic} defaultMessage={trip ? `I'm interested in the ${trip.title} itinerary.` : undefined} />
        <aside className="space-y-6 text-sm">
          <div className="rounded-2xl bg-sand p-6">
            <h2 className="font-display text-xl font-semibold">Booking a day charter?</h2>
            <p className="mt-2 text-muted">You can book most boats online right now with a 50% deposit.</p>
            <Link href="/fleet" className="mt-4 inline-block font-medium text-ocean hover:underline">
              Browse the fleet →
            </Link>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <h2 className="font-display text-xl font-semibold">Common questions</h2>
            <p className="mt-2 text-muted">Deposits, cancellations, what to bring and more.</p>
            <Link href="/faq" className="mt-4 inline-block font-medium text-ocean hover:underline">
              Read the Q&amp;A →
            </Link>
          </div>
        </aside>
      </Container>
    </>
  );
}
