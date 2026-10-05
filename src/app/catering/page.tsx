import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/site-chrome";
import { formatUsd } from "@/lib/domain/money";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Yacht Catering & Drinks in Miami",
  description: "Cheese and sushi platters, drinks packages and grocery stocking for your Miami yacht charter.",
  alternates: { canonical: "/catering" },
};

const CATEGORIES = [
  { key: "platter", title: "Platters" },
  { key: "drinks", title: "Drinks" },
  { key: "grocery", title: "Grocery stocking", intro: "Sourced from Publix or Whole Foods and loaded before you board." },
] as const;

export default async function CateringPage() {
  let items: { id: string; category: string; name: string; description: string | null; tier: string | null; price: number | null }[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.from("catering_items").select("id, category, name, description, tier, price").order("sort_order");
    items = data ?? [];
  }
  return (
    <>
      <PageHeader
        title="Catering & drinks"
        intro="Tell us what you'd like and your broker will confirm the price and send a payment link — nothing is charged at checkout."
      />
      <div className="mx-auto max-w-6xl space-y-10 px-4">
        {items.length === 0 && <EmptyState>Menu items are added from the admin dashboard.</EmptyState>}
        {CATEGORIES.map((cat) => {
          const list = items.filter((i) => i.category === cat.key);
          if (!list.length) return null;
          return (
            <section key={cat.key}>
              <h2 className="text-2xl font-semibold">{cat.title}</h2>
              {"intro" in cat && <p className="mt-1 text-muted">{cat.intro}</p>}
              <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
                {list.map((i) => (
                  <li key={i.id} className="flex justify-between gap-4 p-4 text-sm">
                    <span>
                      <span className="font-medium">{i.name}</span>
                      {i.tier && <span className="text-muted"> · {i.tier}</span>}
                      {i.description && <span className="block text-muted">{i.description}</span>}
                    </span>
                    {i.price != null && <span>{formatUsd(i.price)}</span>}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
