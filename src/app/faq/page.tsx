import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/site-chrome";
import { FAQ_CATEGORIES, type FaqEntry } from "@/content/faq";
import { getFaq } from "@/lib/data/faq";
import { jsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title: "Yacht Charter FAQ",
  description:
    "Frequently asked questions about chartering a yacht in Miami: booking, deposits and payments, gratuity, extras, multi-day trips and more.",
  alternates: { canonical: "/faq" },
};

interface FaqGroup {
  slug: string;
  title: string;
  entries: FaqEntry[];
}

function groupByCategory(entries: FaqEntry[]): FaqGroup[] {
  const groups: FaqGroup[] = FAQ_CATEGORIES.map((c) => ({ ...c, entries: entries.filter((e) => e.category === c.slug) }));
  const other = entries.filter((e) => !FAQ_CATEGORIES.some((c) => c.slug === e.category));
  if (other.length) groups.push({ slug: "more-questions", title: "More questions", entries: other });
  return groups.filter((g) => g.entries.length > 0);
}

function AnswerLink({ entry }: { entry: FaqEntry }) {
  if (!entry.link) return null;
  return (
    <Link href={entry.link.href} className="mt-3 inline-block text-sm font-medium text-ocean hover:underline">
      {entry.link.label} →
    </Link>
  );
}

export default async function FaqPage() {
  const faq = await getFaq();
  const featured = faq.filter((e) => e.featured);
  const groups = groupByCategory(faq.filter((e) => !e.featured));
  const nav = [...(featured.length ? [{ slug: "top-questions", title: "Top questions" }] : []), ...groups];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }),
        }}
      />
      <PageHeader
        eyebrow="FAQ"
        variant={2}
        title="Frequently asked questions"
        intro="Booking, payments and what to expect on the day, answered."
      />

      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
          <nav aria-label="FAQ topics" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible">
              {nav.map((n) => (
                <li key={n.slug}>
                  <a
                    href={`#${n.slug}`}
                    className="block whitespace-nowrap rounded-full border border-line px-4 py-1.5 text-sm text-muted hover:text-foreground lg:rounded-lg lg:border-0 lg:px-3 lg:py-2 lg:hover:bg-sand"
                  >
                    {n.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 space-y-14">
            {featured.length > 0 && (
              <section id="top-questions" className="scroll-mt-24">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ocean">Most asked</p>
                <h2 className="mt-1 text-3xl font-semibold">Top questions</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {featured.map((f) => (
                    <article key={f.slug} id={f.slug} className="scroll-mt-24 rounded-2xl border border-line bg-surface p-6 shadow-sm">
                      <h3 className="font-display text-xl font-semibold">{f.question}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted">{f.answer}</p>
                      <AnswerLink entry={f} />
                    </article>
                  ))}
                </div>
              </section>
            )}

            {groups.map((g) => (
              <section key={g.slug} id={g.slug} className="scroll-mt-24">
                <h2 className="text-2xl font-semibold">{g.title}</h2>
                <div className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface">
                  {g.entries.map((f) => (
                    <details key={f.slug} id={f.slug} className="group scroll-mt-24 px-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                        {f.question}
                        <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"
                          className="shrink-0 text-muted transition group-open:rotate-180">
                          <path d="M5.3 7.3 10 12l4.7-4.7 1.4 1.4L10 14.8 3.9 8.7z" />
                        </svg>
                      </summary>
                      <div className="pb-5">
                        <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{f.answer}</p>
                        <AnswerLink entry={f} />
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}

            <div className="rounded-2xl bg-sand p-8">
              <h2 className="font-display text-2xl font-semibold">Still have a question?</h2>
              <p className="mt-2 text-muted">Send us a message and we&apos;ll get back to you by email.</p>
              <Link
                href="/contact"
                className="mt-5 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
