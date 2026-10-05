import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";

export type Role = "customer" | "owner" | "broker" | "admin";

export interface SessionProfile {
  id: string;
  email: string | null;
  role: Role;
  fullName: string | null;
}

/** Looks up the user and their role once per request. */
export const getSessionProfile = cache(async (): Promise<SessionProfile | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", auth.user.id)
    .single();
  return {
    id: auth.user.id,
    email: auth.user.email ?? null,
    role: (profile?.role as Role | undefined) ?? "customer",
    fullName: profile?.full_name ?? null,
  };
});

/** Gate a server page to one or more roles. Admin passes every gate. */
export async function requireRole(...roles: Role[]): Promise<SessionProfile> {
  const profile = await getSessionProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin" && !roles.includes(profile.role)) redirect("/dashboard");
  return profile;
}
