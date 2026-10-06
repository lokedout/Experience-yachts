import type { PublicYacht } from "@/lib/data/yachts";

/**
 * Sample boats shown ONLY when Supabase isn't configured (local dev and
 * design previews), so layouts can be reviewed with content in them.
 * Names are invented; they are not real listings.
 */
type Demo = Omit<PublicYacht, "id" | "photos" | "is_featured" | "featured_rank"> & { featured?: number };

const DEMO: Demo[] = [
  { slug: "sample-azure-sky", name: "Azure Sky", length_ft: 65, capacity: 13, location: "Miami Beach",
    dock_lat: 25.7905, dock_lng: -80.1418, charter_price: 320000, gratuity_included: false, featured: 1,
    description: "A 65 ft flybridge motor yacht with a shaded aft deck, sun pads on the bow and a full galley. Built for sandbar days and sunset cruises down Biscayne Bay.",
    amenities: ["Captain & crew", "Flybridge", "Water toys", "Bluetooth sound", "Fresh water shower", "Cooler & ice"] },
  { slug: "sample-sea-whisper", name: "Sea Whisper", length_ft: 42, capacity: 12, location: "Coconut Grove",
    dock_lat: 25.7275, dock_lng: -80.2333, charter_price: 180000, gratuity_included: false, featured: 2,
    description: "A nimble 42 ft express cruiser — the easiest way to reach the Key Biscayne sandbar from the Grove.",
    amenities: ["Captain", "Swim platform", "Bluetooth sound", "Paddleboard"] },
  { slug: "sample-golden-hour", name: "Golden Hour", length_ft: 80, capacity: 13, location: "North Miami",
    dock_lat: 25.9020, dock_lng: -80.1335, charter_price: 550000, gratuity_included: true, featured: 3,
    description: "An 80 ft tri-deck with a jacuzzi on the flybridge, minutes from the Haulover sandbar.",
    amenities: ["Captain & crew", "Jacuzzi", "Jet ski available", "Seabob", "Stewardess"] },
  { slug: "sample-blue-current", name: "Blue Current", length_ft: 55, capacity: 13, location: "Fort Lauderdale",
    dock_lat: 26.1185, dock_lng: -80.1090, charter_price: 260000, gratuity_included: false,
    description: "A 55 ft sport yacht for cruising the Intracoastal and Fort Lauderdale's canals.",
    amenities: ["Captain", "Swim platform", "Snorkel gear"] },
  { slug: "sample-coral-drift", name: "Coral Drift", length_ft: 38, capacity: 10, location: "Miami Beach",
    dock_lat: 25.7700, dock_lng: -80.1380, charter_price: 120000, gratuity_included: false,
    description: "A 38 ft center console set up for fishing, wakeboarding and e-foiling.",
    amenities: ["Captain", "Fishing gear", "Wakeboard", "E-foil available"] },
  { slug: "sample-starboard-nights", name: "Starboard Nights", length_ft: 100, capacity: 13, location: "Miami Beach",
    dock_lat: 25.7740, dock_lng: -80.1860, charter_price: 950000, gratuity_included: false,
    description: "A 100 ft superyacht with four staterooms — made for overnights and trips to the Bahamas.",
    amenities: ["Full crew", "Chef available", "4 staterooms", "Jet skis", "Tender"] },
];

export const DEMO_YACHTS: PublicYacht[] = DEMO.map((d, i) => ({
  ...d,
  id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
  photos: [],
  is_featured: d.featured != null,
  featured_rank: d.featured ?? null,
}));

export const DEMO_PLACES = [
  { id: "p1", slug: "haulover-sandbar", kind: "sandbar" as const, name: "Haulover Sandbar", area: "North Miami", summary: null, lat: 25.9031, lng: -80.1208 },
  { id: "p2", slug: "key-biscayne-sandbar", kind: "sandbar" as const, name: "Key Biscayne Sandbar", area: "Key Biscayne", summary: null, lat: 25.7449, lng: -80.1748 },
  { id: "p3", slug: "sea-spice", kind: "restaurant" as const, name: "Sea Spice", area: "Miami River", summary: null, lat: 25.7826, lng: -80.2210 },
  { id: "p4", slug: "regatta-grove", kind: "restaurant" as const, name: "Regatta Grove", area: "Coconut Grove", summary: null, lat: 25.7270, lng: -80.2318 },
];
