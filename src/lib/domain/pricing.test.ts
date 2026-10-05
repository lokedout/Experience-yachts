import { describe, expect, it } from "vitest";
import { dollars } from "./money";
import { quoteCheckout } from "./pricing";

describe("quoteCheckout", () => {
  it("adds 7% tax and 15% gratuity to the charter price", () => {
    const q = quoteCheckout({ basePrice: dollars(2000), gratuityIncluded: false });
    expect(q.boatTax).toBe(dollars(140));
    expect(q.gratuity).toBe(dollars(300));
    expect(q.total).toBe(dollars(2440));
  });

  it("takes a deposit of 50% base + tax on that half; gratuity sits in the balance", () => {
    const q = quoteCheckout({ basePrice: dollars(2000), gratuityIncluded: false });
    expect(q.deposit).toBe(dollars(1070)); // 1000 + 70
    expect(q.balance).toBe(dollars(1370)); // 1000 + 70 + 300
    expect(q.deposit + q.balance).toBe(q.total);
  });

  it("does not add gratuity when the boat price already includes it", () => {
    const q = quoteCheckout({ basePrice: dollars(2000), gratuityIncluded: true });
    expect(q.gratuity).toBe(0);
    expect(q.total).toBe(dollars(2140));
  });

  it("taxes add-ons without gratuity and splits them 50/50 across deposit and balance", () => {
    const q = quoteCheckout({
      basePrice: dollars(2000),
      gratuityIncluded: false,
      addOns: [
        { name: "Audio package", unitPrice: dollars(1000), quantity: 1 },
        { name: "Extra speaker", unitPrice: dollars(300), quantity: 2 },
      ],
    });
    expect(q.addOnSubtotal).toBe(dollars(1600));
    expect(q.addOnTax).toBe(dollars(112));
    expect(q.gratuity).toBe(dollars(300)); // unchanged by add-ons
    expect(q.deposit).toBe(dollars(1070 + 800 + 56));
    expect(q.total).toBe(dollars(2440 + 1712));
    expect(q.lines.map((l) => l.label)).toContain("Extra speaker × 2");
  });

  it("applies discount codes to the boat price before tax and gratuity", () => {
    const pct = quoteCheckout({
      basePrice: dollars(2000),
      gratuityIncluded: false,
      discount: { kind: "percent", value: 10 },
    });
    expect(pct.discount).toBe(dollars(200));
    expect(pct.boatTax).toBe(dollars(126));
    expect(pct.gratuity).toBe(dollars(270));

    const flat = quoteCheckout({
      basePrice: dollars(100),
      gratuityIncluded: false,
      discount: { kind: "flat", value: dollars(500) },
    });
    expect(flat.discount).toBe(dollars(100)); // capped at price
    expect(flat.total).toBe(0);
  });

  it("keeps deposit + balance equal to total with odd cent amounts", () => {
    const q = quoteCheckout({
      basePrice: 123_457,
      gratuityIncluded: false,
      addOns: [{ name: "DJ", unitPrice: 10_001, quantity: 3 }],
    });
    expect(q.deposit + q.balance).toBe(q.total);
  });
});
