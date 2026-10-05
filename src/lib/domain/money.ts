/**
 * All money in the domain layer is integer cents. Rounding happens once per
 * computed line (half away from zero), never on intermediate floats that get
 * reused, so line items always sum exactly to totals.
 */
export type Cents = number;

export function roundCents(value: number): Cents {
  return Math.sign(value) * Math.round(Math.abs(value));
}

/** Applies a percentage expressed as a whole/decimal percent (7 = 7%). */
export function percentOf(amount: Cents, percent: number): Cents {
  return roundCents((amount * percent) / 100);
}

export function dollars(amount: number): Cents {
  return roundCents(amount * 100);
}

export function formatUsd(amount: Cents): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
  }).format(amount / 100);
}
