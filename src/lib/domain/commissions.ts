import { percentOf, type Cents } from "./money";

export type CommissionType = "margin_percent" | "flat_fee" | "markup_on_owner_rate";

export interface BrokerTerms {
  id: string;
  commissionType: CommissionType;
  /**
   * margin_percent: percent of Josh's margin (e.g. 20 = 20%).
   * flat_fee: cents per booking.
   * markup_on_owner_rate: unused — the broker's earnings are their own markup.
   */
  rate: number;
}

export interface BookingEconomics {
  ownerRate: Cents;
  /** What the customer actually paid for the boat (after negotiation/discount, before tax/gratuity). */
  chargedPrice: Cents;
}

export function margin({ ownerRate, chargedPrice }: BookingEconomics): Cents {
  return chargedPrice - ownerRate;
}

/** One broker's payout for one booking, from that broker's own type and rate. */
export function brokerPayout(broker: BrokerTerms, booking: BookingEconomics): Cents {
  const m = margin(booking);
  switch (broker.commissionType) {
    case "margin_percent":
      return m > 0 ? percentOf(m, broker.rate) : 0;
    case "flat_fee":
      return Math.round(broker.rate);
    case "markup_on_owner_rate":
      // Broker is given the owner rate as their base and keeps whatever they
      // charge above it. Open question in the spec: whether this type books
      // through the platform at all.
      return Math.max(m, 0);
  }
}

export interface BookingSplit {
  margin: Cents;
  listingBrokerPayout: Cents;
  referringBrokerPayout: Cents;
  /** Josh's net after both broker payouts (can go negative; surfaced, not hidden). */
  houseNet: Cents;
}

/**
 * Listing and referring brokers are paid independently — there is no shared
 * pool. Either or both may be absent.
 */
export function splitBooking(
  booking: BookingEconomics,
  listingBroker?: BrokerTerms | null,
  referringBroker?: BrokerTerms | null,
): BookingSplit {
  const m = margin(booking);
  const listingBrokerPayout = listingBroker ? brokerPayout(listingBroker, booking) : 0;
  const referringBrokerPayout =
    referringBroker && referringBroker.id !== listingBroker?.id
      ? brokerPayout(referringBroker, booking)
      : 0;
  return {
    margin: m,
    listingBrokerPayout,
    referringBrokerPayout,
    houseNet: m - listingBrokerPayout - referringBrokerPayout,
  };
}

export type QuoteValidation =
  | { ok: true; quotedPrice: Cents }
  | { ok: false; reason: "above_list_price" | "below_wholesale_floor" | "invalid" };

/**
 * A broker may quote a client anywhere from full list price down to their
 * wholesale rate on that boat, never below it.
 */
export function validateBrokerQuote(
  listPrice: Cents,
  wholesaleRate: Cents,
  quotedPrice: Cents,
): QuoteValidation {
  if (!Number.isInteger(quotedPrice) || quotedPrice <= 0) return { ok: false, reason: "invalid" };
  if (quotedPrice > listPrice) return { ok: false, reason: "above_list_price" };
  if (quotedPrice < wholesaleRate) return { ok: false, reason: "below_wholesale_floor" };
  return { ok: true, quotedPrice };
}
