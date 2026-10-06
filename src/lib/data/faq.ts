import "server-only";
import { LAUNCH_FAQ, type FaqEntry } from "@/content/faq";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/**
 * FAQ for the FAQ page (and later the chat assistant, which answers from the
 * same content). Published rows in `faq_entries` take over once any exist;
 * until then the launch FAQ in src/content/faq.ts is used.
 */
export async function getFaq(): Promise<FaqEntry[]> {
  if (!isSupabaseConfigured) return LAUNCH_FAQ;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faq_entries")
    .select("id, question, answer, category, featured")
    .order("sort_order");
  if (error) console.error("faq_entries query failed; showing launch FAQ", error);
  if (error || !data?.length) return LAUNCH_FAQ;
  return data.map((row) => ({
    slug: `faq-${String(row.id).slice(0, 8)}`,
    question: row.question,
    answer: row.answer,
    category: row.category,
    featured: row.featured,
  }));
}
