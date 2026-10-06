import "server-only";
import { DEMO_PLACES, DEMO_YACHTS } from "@/content/demo-yachts";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** Public yacht shape — from the `yachts_public` view, never owner/wholesale rates. */
export interface PublicYacht {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  length_ft: number | null;
  capacity: number | null;
  location: string | null;
  dock_lat: number | null;
  dock_lng: number | null;
  charter_price: number | null;
  gratuity_included: boolean;
  amenities: string[];
  photos: string[];
  is_featured: boolean;
  featured_rank: number | null;
}

export interface FleetFilters {
  q?: string;
  location?: string;
  minLength?: number;
  maxLength?: number;
  maxPrice?: number; // cents
  minGuests?: number;
}

/** True when pages are showing sample boats because Supabase isn't connected. */
export const usingSampleData = !isSupabaseConfigured;

function filterDemo(filters: FleetFilters): PublicYacht[] {
  const q = filters.q?.toLowerCase();
  return DEMO_YACHTS.filter(
    (y) =>
      (!q || y.name.toLowerCase().includes(q)) &&
      (!filters.location || y.location === filters.location) &&
      (!filters.minLength || (y.length_ft ?? 0) >= filters.minLength) &&
      (!filters.maxLength || (y.length_ft ?? 0) <= filters.maxLength) &&
      (!filters.maxPrice || (y.charter_price ?? 0) <= filters.maxPrice) &&
      (!filters.minGuests || (y.capacity ?? 0) >= filters.minGuests),
  ).sort((a, b) => a.name.localeCompare(b.name));
}

export async function listYachts(filters: FleetFilters = {}, limit?: number): Promise<PublicYacht[]> {
  if (!isSupabaseConfigured) return filterDemo(filters).slice(0, limit);
  const supabase = await createClient();
  let query = supabase.from("yachts_public").select("*").order("name");
  if (filters.q) query = query.ilike("name", `%${filters.q.replace(/[%_,()]/g, "")}%`);
  if (filters.location) query = query.eq("location", filters.location);
  if (filters.minLength) query = query.gte("length_ft", filters.minLength);
  if (filters.maxLength) query = query.lte("length_ft", filters.maxLength);
  if (filters.maxPrice) query = query.lte("charter_price", filters.maxPrice);
  if (filters.minGuests) query = query.gte("capacity", filters.minGuests);
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as PublicYacht[];
}

export async function listFeaturedYachts(): Promise<PublicYacht[]> {
  if (!isSupabaseConfigured) {
    return DEMO_YACHTS.filter((y) => y.is_featured).sort((a, b) => a.featured_rank! - b.featured_rank!);
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("yachts_public")
    .select("*")
    .eq("is_featured", true)
    .order("featured_rank", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as PublicYacht[];
}

export async function listLocations(): Promise<string[]> {
  if (!isSupabaseConfigured) return [...new Set(DEMO_YACHTS.map((y) => y.location!))].sort();
  const supabase = await createClient();
  const { data } = await supabase.from("yachts_public").select("location");
  return [...new Set((data ?? []).map((r) => r.location).filter(Boolean) as string[])].sort();
}

export async function getYachtBySlug(slug: string): Promise<PublicYacht | null> {
  if (!isSupabaseConfigured) return DEMO_YACHTS.find((y) => y.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("yachts_public").select("*").eq("slug", slug).maybeSingle();
  return (data as PublicYacht | null) ?? null;
}

export interface UnavailableRange {
  starts_at: string;
  ends_at: string;
}

export async function getUnavailability(yachtId: string): Promise<UnavailableRange[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("yacht_unavailability")
    .select("starts_at, ends_at")
    .eq("yacht_id", yachtId)
    .gte("ends_at", new Date().toISOString())
    .order("starts_at");
  return (data ?? []) as UnavailableRange[];
}

export interface Place {
  id: string;
  slug: string;
  kind: "sandbar" | "destination" | "restaurant" | "overnight_spot";
  name: string;
  area: string | null;
  summary: string | null;
  lat: number | null;
  lng: number | null;
}

export async function listPlaces(): Promise<Place[]> {
  if (!isSupabaseConfigured) return DEMO_PLACES;
  const supabase = await createClient();
  const { data } = await supabase
    .from("destinations")
    .select("id, slug, kind, name, area, summary, lat, lng")
    .order("name");
  return (data ?? []) as Place[];
}
