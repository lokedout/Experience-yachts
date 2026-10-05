"use server";

import { revalidatePath } from "next/cache";
import { requireRole, type Role } from "@/lib/auth";
import type { CommissionType } from "@/lib/domain/commissions";
import { dollars } from "@/lib/domain/money";
import { createClient } from "@/lib/supabase/server";

const ROLES: Role[] = ["customer", "owner", "broker", "admin"];
const TYPES: CommissionType[] = ["margin_percent", "flat_fee", "markup_on_owner_rate"];

async function admin() {
  await requireRole("admin");
  return createClient();
}

export async function setUserRole(form: FormData) {
  const supabase = await admin();
  const role = String(form.get("role")) as Role;
  if (!ROLES.includes(role)) return;
  const userId = String(form.get("user_id"));
  await supabase.from("profiles").update({ role }).eq("id", userId);
  if (role === "broker") {
    // Every broker needs terms; start at 0% of margin, unapproved.
    await supabase
      .from("brokers")
      .upsert(
        { user_id: userId, display_name: String(form.get("name") || "New broker"), commission_type: "margin_percent", rate: 0 },
        { onConflict: "user_id", ignoreDuplicates: true },
      );
  }
  revalidatePath("/dashboard/admin");
}

export async function saveBroker(form: FormData) {
  const supabase = await admin();
  const type = String(form.get("commission_type")) as CommissionType;
  if (!TYPES.includes(type)) return;
  const rawRate = Number(form.get("rate")) || 0;
  await supabase
    .from("brokers")
    .update({
      commission_type: type,
      rate: type === "flat_fee" ? dollars(rawRate) : rawRate,
      approved: form.get("approved") === "on",
      wholesale_access: form.get("wholesale_access") === "on",
      referral_slug: String(form.get("referral_slug") ?? "").trim().toLowerCase() || null,
    })
    .eq("id", String(form.get("id")));
  revalidatePath("/dashboard/admin");
}

export async function saveYachtPricing(form: FormData) {
  const supabase = await admin();
  const cents = (k: string) => (form.get(k) ? dollars(Number(form.get(k))) : null);
  const rank = form.get("featured_rank") ? Number(form.get("featured_rank")) : null;
  await supabase
    .from("yachts")
    .update({
      charter_price: cents("charter_price"),
      wholesale_rate: cents("wholesale_rate"),
      owner_rate: cents("owner_rate"),
      gratuity_included: form.get("gratuity_included") === "on",
      is_featured: rank != null,
      featured_rank: rank,
      is_published: form.get("is_published") === "on",
    })
    .eq("id", String(form.get("id")));
  revalidatePath("/dashboard/admin");
  revalidatePath("/");
}

export async function toggleAnyDiscountCode(form: FormData) {
  const supabase = await admin();
  await supabase.from("discount_codes").update({ active: form.get("active") === "true" }).eq("id", String(form.get("id")));
  revalidatePath("/dashboard/admin");
}
