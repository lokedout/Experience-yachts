import { dollars, type Cents } from "./money";

export interface AddOnDefinition {
  slug: string;
  name: string;
  description: string;
  unitPrice: Cents;
  unit: "each" | "hour";
  maxQuantity: number;
}

/**
 * Launch audio/DJ add-ons from the spec. The database `add_ons` table is the
 * source of truth once seeded; this list seeds it and backs tests.
 */
export const LAUNCH_ADD_ONS: AddOnDefinition[] = [
  {
    slug: "audio-package",
    name: "Audio package",
    description: "2 QSC K12.2 speakers and 1 QSC KS112 subwoofer",
    unitPrice: dollars(1000),
    unit: "each",
    maxQuantity: 1,
  },
  {
    slug: "extra-speaker",
    name: "Extra speaker",
    description: "Additional QSC K12.2 speaker (up to 6 speakers in total)",
    unitPrice: dollars(300),
    unit: "each",
    // The audio package already includes 2 speakers; 6 total => 4 extra.
    maxQuantity: 4,
  },
  {
    slug: "dj-deck",
    name: "DJ deck",
    description: "Pioneer XDJ-AZ",
    unitPrice: dollars(400),
    unit: "each",
    maxQuantity: 1,
  },
  {
    slug: "dj-setup-pro",
    name: "Alternate DJ setup",
    description: "2 CDJ-3000 players and a V10 mixer",
    unitPrice: dollars(800),
    unit: "each",
    maxQuantity: 1,
  },
  {
    slug: "dj",
    name: "DJ",
    description: "Live DJ, starting at $100 per hour",
    unitPrice: dollars(100),
    unit: "hour",
    maxQuantity: 12,
  },
];
