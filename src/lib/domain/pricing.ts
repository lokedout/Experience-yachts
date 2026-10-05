import { percentOf, type Cents } from "./money";

export const TAX_PERCENT = 7;
export const GRATUITY_PERCENT = 15;
export const DEPOSIT_PERCENT = 50;

export type DiscountCode =
  | { kind: "percent"; value: number }
  | { kind: "flat"; value: Cents };

export interface AddOnSelection {
  name: string;
  /** Unit price in cents (e.g. $300 per extra speaker, $100 per DJ hour). */
  unitPrice: Cents;
  quantity: number;
}

export interface CheckoutInput {
  /** The boat's charter price, or a broker's negotiated quote. */
  basePrice: Cents;
  /** When true the boat's price already includes gratuity, so none is added. */
  gratuityIncluded: boolean;
  addOns?: AddOnSelection[];
  discount?: DiscountCode | null;
}

export interface CheckoutLine {
  label: string;
  amount: Cents;
}

export interface CheckoutQuote {
  lines: CheckoutLine[];
  boatSubtotal: Cents;
  discount: Cents;
  boatTax: Cents;
  gratuity: Cents;
  addOnSubtotal: Cents;
  addOnTax: Cents;
  total: Cents;
  /** Due now: 50% of the (discounted) base + its tax, 50% of add-ons + their tax. */
  deposit: Cents;
  /** Remaining 50% of base + tax, all gratuity, remaining 50% of add-ons + tax. */
  balance: Cents;
}

export function discountAmount(price: Cents, discount?: DiscountCode | null): Cents {
  if (!discount) return 0;
  const raw = discount.kind === "percent" ? percentOf(price, discount.value) : discount.value;
  return Math.min(Math.max(raw, 0), price);
}

/**
 * Builds the checkout breakdown described in the spec:
 * - boat price + 7% tax + 15% gratuity (gratuity skipped when already included)
 * - add-ons taxed at 7%, never carry gratuity
 * - deposit = 50% of base + tax on that half, plus 50% of add-ons + their tax
 * - gratuity is entirely in the remaining balance
 *
 * Assumption pending Josh's confirmation: discount codes apply to the boat
 * price only (not add-ons), and tax/gratuity are computed after the discount.
 */
export function quoteCheckout(input: CheckoutInput): CheckoutQuote {
  const { basePrice, gratuityIncluded, addOns = [], discount } = input;
  if (!Number.isInteger(basePrice) || basePrice < 0) {
    throw new Error("basePrice must be a non-negative integer number of cents");
  }

  const discountCents = discountAmount(basePrice, discount);
  const boatSubtotal = basePrice - discountCents;
  const boatTax = percentOf(boatSubtotal, TAX_PERCENT);
  const gratuity = gratuityIncluded ? 0 : percentOf(boatSubtotal, GRATUITY_PERCENT);

  const lines: CheckoutLine[] = [{ label: "Charter", amount: basePrice }];
  if (discountCents > 0) lines.push({ label: "Discount", amount: -discountCents });

  let addOnSubtotal = 0;
  for (const addOn of addOns) {
    if (addOn.quantity <= 0) continue;
    const amount = addOn.unitPrice * addOn.quantity;
    addOnSubtotal += amount;
    lines.push({
      label: addOn.quantity > 1 ? `${addOn.name} × ${addOn.quantity}` : addOn.name,
      amount,
    });
  }
  const addOnTax = percentOf(addOnSubtotal, TAX_PERCENT);

  lines.push({ label: `Tax (${TAX_PERCENT}%)`, amount: boatTax + addOnTax });
  lines.push({
    label: gratuityIncluded ? "Gratuity (included in price)" : `Gratuity (${GRATUITY_PERCENT}%)`,
    amount: gratuity,
  });

  const total = boatSubtotal + boatTax + gratuity + addOnSubtotal + addOnTax;

  const boatDepositBase = percentOf(boatSubtotal, DEPOSIT_PERCENT);
  const addOnDepositBase = percentOf(addOnSubtotal, DEPOSIT_PERCENT);
  const deposit =
    boatDepositBase +
    percentOf(boatDepositBase, TAX_PERCENT) +
    addOnDepositBase +
    percentOf(addOnDepositBase, TAX_PERCENT);

  return {
    lines,
    boatSubtotal,
    discount: discountCents,
    boatTax,
    gratuity,
    addOnSubtotal,
    addOnTax,
    total,
    deposit,
    balance: total - deposit,
  };
}
