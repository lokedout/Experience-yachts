import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/site-chrome";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { jsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title: "Yacht Charter Q&A",
  description: "Answers to the questions people ask most about chartering a yacht in Miami.",
  alternates: { canonical: "/faq" },
};

async function getFaq() {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("faq_entries").select("id, question, answer").order("sort_order");
  return data ?? [];
}

export default async function FaqPage() {
  const faq = await getFaq();
  return (
    <>
      {faq.length > 0 && (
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
      )}
      <PageHeader eyebrow="Q&A" variant={2} title="Questions & answers" intro="Everything people ask before they charter." />
      <div className="mx-auto max-w-3xl px-4 py-12">
        {faq.length ? (
          <div className="divide-y divide-line">
            {faq.map((f) => (
              <details key={f.id} className="py-4">
                <summary className="cursor-pointer font-medium">{f.question}</summary>
                <p className="mt-2 whitespace-pre-line text-muted">{f.answer}</p>
              </details>
            ))}
          </div>
        ) : (
          <EmptyState>Questions are added from the admin dashboard.</EmptyState>
        )}
      </div>
    </>
  );
}
