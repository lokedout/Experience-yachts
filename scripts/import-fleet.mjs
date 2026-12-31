// Syncs data/fleet.csv into the Supabase `yachts` table.
// New boats are inserted UNPUBLISHED (is_published=false) so Josh can set the
// price and publish from the admin dashboard. Existing boats only get their
// name, length, location and photos refreshed; prices/publish state are never touched.
// Usage: NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-fleet.mjs [--dry]
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const dry = process.argv.includes("--dry");

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = ""; rows.push(row); row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const boats = parseCsv(readFileSync(new URL("../data/fleet.csv", import.meta.url), "utf8")).map((r) => ({
  slug: slugify([r.builder, r.length_ft, r.name].filter(Boolean).join(" ")),
  name: r.name || [r.builder, r.length_ft && `${r.length_ft}'`].filter(Boolean).join(" "),
  length_ft: r.length_ft ? Number(r.length_ft) : null,
  location: r.marina || null,
  photos: r.photos ? [r.photos] : [],
}));

// Same builder/length/name twice (e.g. two unnamed Pardo 43s): keep both, suffix -2, -3...
const seen = new Map();
for (const b of boats) {
  if (!b.slug) throw new Error(`Row has no usable name: ${JSON.stringify(b)}`);
  const n = (seen.get(b.slug) ?? 0) + 1;
  seen.set(b.slug, n);
  if (n > 1) b.slug = `${b.slug}-${n}`;
}

if (dry) { console.log(`${boats.length} boats parsed OK`); process.exit(0); }

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { data: existing, error } = await supabase.from("yachts").select("slug").in("slug", boats.map((b) => b.slug));
if (error) throw error;
const have = new Set(existing.map((e) => e.slug));

const fresh = boats.filter((b) => !have.has(b.slug)).map((b) => ({ ...b, is_published: false }));
if (fresh.length) {
  const { error: e } = await supabase.from("yachts").insert(fresh);
  if (e) throw e;
}
for (const b of boats.filter((b) => have.has(b.slug))) {
  const { error: e } = await supabase.from("yachts").update({ name: b.name, length_ft: b.length_ft, location: b.location, photos: b.photos }).eq("slug", b.slug);
  if (e) throw e;
}
console.log(`Added ${fresh.length} new (unpublished), refreshed ${boats.length - fresh.length}.`);
