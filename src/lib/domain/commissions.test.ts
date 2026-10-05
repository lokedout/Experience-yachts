import { describe, expect, it } from "vitest";
import { brokerPayout, splitBooking, validateBrokerQuote, type BrokerTerms } from "./commissions";
import { dollars } from "./money";

const booking = { ownerRate: dollars(1500), chargedPrice: dollars(2000) };

const marginBroker: BrokerTerms = { id: "a", commissionType: "margin_percent", rate: 20 };
const concierge: BrokerTerms = { id: "b", commissionType: "margin_percent", rate: 5 };
const flatBroker: BrokerTerms = { id: "c", commissionType: "flat_fee", rate: dollars(150) };
const markupBroker: BrokerTerms = { id: "d", commissionType: "markup_on_owner_rate", rate: 0 };

describe("brokerPayout", () => {
  it("pays margin-percentage brokers against Josh's margin, not the charter price", () => {
    expect(brokerPayout(marginBroker, booking)).toBe(dollars(100));
    expect(brokerPayout(concierge, booking)).toBe(dollars(25));
  });

  it("pays flat-fee brokers a fixed amount regardless of margin", () => {
    expect(brokerPayout(flatBroker, booking)).toBe(dollars(150));
    expect(brokerPayout(flatBroker, { ownerRate: 100, chargedPrice: 100 })).toBe(dollars(150));
  });

  it("gives markup brokers everything above the owner rate", () => {
    expect(brokerPayout(markupBroker, booking)).toBe(dollars(500));
  });

  it("never pays a negative margin commission", () => {
    expect(brokerPayout(marginBroker, { ownerRate: 2000, chargedPrice: 1800 })).toBe(0);
  });
});

describe("splitBooking", () => {
  it("pays listing and referring brokers independently", () => {
    const split = splitBooking(booking, marginBroker, flatBroker);
    expect(split).toEqual({
      margin: dollars(500),
      listingBrokerPayout: dollars(100),
      referringBrokerPayout: dollars(150),
      houseNet: dollars(250),
    });
  });

  it("handles bookings with no brokers", () => {
    expect(splitBooking(booking).houseNet).toBe(dollars(500));
  });

  it("does not pay the same broker twice when they are both listing and referring", () => {
    expect(splitBooking(booking, marginBroker, marginBroker).referringBrokerPayout).toBe(0);
  });

  it("computes payouts off the negotiated price the client actually paid", () => {
    const negotiated = { ownerRate: dollars(1500), chargedPrice: dollars(1800) };
    expect(splitBooking(negotiated, marginBroker).listingBrokerPayout).toBe(dollars(60));
  });
});

describe("validateBrokerQuote", () => {
  it("allows quotes between wholesale and list price inclusive", () => {
    expect(validateBrokerQuote(dollars(2000), dollars(1650), dollars(1650)).ok).toBe(true);
    expect(validateBrokerQuote(dollars(2000), dollars(1650), dollars(2000)).ok).toBe(true);
  });

  it("rejects quotes below the broker's wholesale floor or above list", () => {
    expect(validateBrokerQuote(dollars(2000), dollars(1650), dollars(1600))).toEqual({
      ok: false,
      reason: "below_wholesale_floor",
    });
    expect(validateBrokerQuote(dollars(2000), dollars(1650), dollars(2100))).toEqual({
      ok: false,
      reason: "above_list_price",
    });
  });
});
