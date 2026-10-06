"use server";

import { getSessionProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export interface ContactState {
  sent?: boolean;
  error?: string;
}

const KINDS = ["general", "multi_day", "chef_dining", "catering", "drinks"] as const;

export async function sendInquiry(_prev: ContactState, form: FormData): Promise<ContactState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const kind = KINDS.find((k) => k === form.get("kind")) ?? "general";
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) {
    return { error: "Please add your name, a valid email and a message." };
  }
  if (!isSupabaseConfigured) return { error: "Messages open once the site is connected." };

  const profile = await getSessionProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert({
    kind,
    customer_id: profile?.id ?? null,
    name,
    email,
    phone: String(form.get("phone") ?? "").trim() || null,
    message: [form.get("date") && `Preferred date: ${form.get("date")}`, form.get("guests") && `Guests: ${form.get("guests")}`, message]
      .filter(Boolean)
      .join("\n"),
  });
  return error ? { error: "Couldn't send that. Please try again." } : { sent: true };
}
