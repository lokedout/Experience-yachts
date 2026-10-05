"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { dollars } from "@/lib/domain/money";
import { createClient } from "@/lib/supabase/server";

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function yachtFields(form: FormData) {
  const num = (k: string) => (form.get(k) ? Number(form.get(k)) : null);
  return {
    name: String(form.get("name") ?? "").trim(),
    description: String(form.get("description") ?? "") || null,
    location: String(form.get("location") ?? "") || null,
    length_ft: num("length_ft"),
    capacity: num("capacity"),
    owner_rate: form.get("owner_rate") ? dollars(Number(form.get("owner_rate"))) : null,
    amenities: String(form.get("amenities") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    photos: String(form.get("photos") ?? "").split(/\s+/).filter((s) => s.startsWith("https://")),
  };
}

// RLS limits owners to rows where owner_id = auth.uid(); a trigger keeps
// pricing/pinning admin-only.
export async function saveOwnerYacht(form: FormData) {
  const profile = await requireRole("owner");
  const supabase = await createClient();
  const id = String(form.get("id") ?? "");
  const fields = yachtFields(form);
  if (!fields.name) return;
  if (id) {
    await supabase.from("yachts").update(fields).eq("id", id).eq("owner_id", profile.id);
  } else {
    await supabase.from("yachts").insert({ ...fields, owner_id: profile.id, slug: slugify(fields.name), is_published: false });
  }
  revalidatePath("/dashboard/owner");
}

export async function deleteOwnerYacht(form: FormData) {
  const profile = await requireRole("owner");
  const supabase = await createClient();
  await supabase.from("yachts").delete().eq("id", String(form.get("id"))).eq("owner_id", profile.id);
  revalidatePath("/dashboard/owner");
}
