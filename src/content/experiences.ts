/**
 * Launch copy for the Experiences & Destinations guide. The database tables
 * (experiences, destinations, itineraries) take over as content is written;
 * this keeps the page meaningful from day one.
 */
export const ACTIVITIES = [
  { slug: "fishing", title: "Fishing", blurb: "Inshore and offshore trips out of Miami's inlets." },
  { slug: "wakeboarding", title: "Wakeboarding", blurb: "Calm bay water and a boat built to pull." },
  { slug: "e-foiling", title: "E-foiling", blurb: "Glide above Biscayne Bay on an electric hydrofoil." },
  { slug: "scuba-diving", title: "Scuba diving", blurb: "Reefs and wrecks a short run offshore." },
  { slug: "corporate-charters", title: "Corporate charters", blurb: "For groups over 13 people." },
  { slug: "events", title: "Events & brand activations", blurb: "Launches, shoots and hosted events on the water." },
  { slug: "bachelorette", title: "Bachelorette parties", blurb: "Sandbar, music and a day to remember." },
  { slug: "weddings", title: "Weddings", blurb: "Ceremonies, receptions and after-parties afloat." },
];

export const DESTINATIONS = [
  {
    slug: "haulover-sandbar",
    name: "Haulover Sandbar",
    summary: "Miami's best-known party sandbar, just inside Haulover Inlet in North Miami.",
  },
  {
    slug: "key-biscayne-sandbar",
    name: "Key Biscayne Sandbar",
    summary: "Clear, shallow water off Key Biscayne — calmer and more scenic than Haulover.",
  },
];

/** Every restaurant on this list has its own dock. */
export const DOCK_AND_DINE = [
  "Sea Spice",
  "Kiki",
  "Zuma",
  "Bagatelle",
  "Casa Neos",
  "Joia Beach",
  "American Social",
  "Casablanca",
  "Habibi",
  "Regatta Grove",
];

export const MULTI_DAY = [
  { slug: "bahamas", title: "The Bahamas", blurb: "Cross the Gulf Stream to Bimini and beyond." },
  { slug: "florida-keys", title: "The Florida Keys", blurb: "Island-hop south through the Keys." },
  {
    slug: "local-overnight",
    title: "Local overnights",
    blurb: "Sleep aboard at spots around Miami with snorkeling, diving and fishing.",
  },
];

export const CHEF_DINING = [
  { title: "Sushi bar with hand rolls", blurb: "A chef aboard rolling to order." },
  { title: "Oyster station", blurb: "Shucked fresh on deck." },
];
