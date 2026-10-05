"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";

export interface LoginState {
  sent?: boolean;
  error?: string;
}

export async function sendMagicLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const next = String(form.get("next") ?? "/dashboard");
  const referralCode = String(form.get("referral") ?? "").trim().toUpperCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email." };

  const origin = (await headers()).get("origin") ?? SITE_URL;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      data: referralCode ? { referral_code: referralCode } : undefined,
    },
  });
  return error ? { error: error.message } : { sent: true };
}
