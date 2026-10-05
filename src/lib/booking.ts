import "server-only";
import { splitBooking, type BrokerTerms, type CommissionType } from "./domain/commissions";
import { quoteCheckout, type DiscountCode } from "./domain/pricing";
import { createServiceClient } from "./supabase/server";

export interface BookingRequest {
  slug: string;
  charterDate: string; // YYYY-MM-DD
  guests?: number;
  addOns: Record<string, number>; // add-on slug -> quantity
  discountCode?: string;
  customerId: string | null;
  referringBrokerSlug?: string | null;
  bookingForm: Record<string, string>;
}

export class BookingError extends Error {}

type Db = ReturnType<typeof createServiceClient>;

async function brokerTerms(db: Db, where: { id?: string | null; slug?: string | null }) {
  if (!where.id && !where.slug) return null;
  const q = db.from("brokers").select("id, commission_type, rate").eq("approved", true);
  const { data } = await (where.id ? q.eq("id", where.id) : q.eq("referral_slug", where.slug!)).maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    commissionType: data.commission_type as CommissionType,
    rate: Number(data.rate),
  } satisfies BrokerTerms;
}

/**
 * Prices and records a pending direct booking. All prices are recomputed
 * server-side from the database; nothing the browser sends is trusted.
 */
export async function createPendingBooking(req: BookingRequest) {
  const db = createServiceClient();

  const { data: yacht } = await db
    .from("yachts")
    .select("id, name, owner_rate, charter_price, gratuity_included, listing_broker_id, is_published")
    .eq("slug", req.slug)
    .maybeSingle();
  if (!yacht?.is_published || yacht.charter_price == null || yacht.owner_rate == null) {
    throw new BookingError("This boat can't be booked online yet.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.charterDate) || req.charterDate < new Date().toISOString().slice(0, 10)) {
    throw new BookingError("Pick a future date.");
  }
  const dayStart = `${req.charterDate}T00:00:00Z`;
  const { data: clashes } = await db
    .from("yacht_unavailability")
    .select("starts_at")
    .eq("yacht_id", yacht.id)
    .lt("starts_at", new Date(Date.parse(dayStart) + 86_400_000).toISOString())
    .gt("ends_at", dayStart)
    .limit(1);
  if (clashes?.length) throw new BookingError("That date is already booked.");

  const wanted = Object.entries(req.addOns).filter(([, qty]) => qty > 0);
  const { data: addOnRows } = wanted.length
    ? await db.from("add_ons").select("id, slug, name, unit_price, max_quantity").eq("active", true)
        .in("slug", wanted.map(([slug]) => slug))
    : { data: [] as { id: string; slug: string; name: string; unit_price: number; max_quantity: number }[] };
  const addOns = (addOnRows ?? []).map((row) => ({
    row,
    quantity: Math.min(Math.floor(req.addOns[row.slug] ?? 0), row.max_quantity),
  }));

  let discount: DiscountCode | null = null;
  let discountCodeId: string | null = null;
  if (req.discountCode) {
    const { data: code } = await db
      .from("discount_codes")
      .select("id, kind, amount, active, expires_at")
      .eq("code", req.discountCode.trim().toUpperCase())
      .maybeSingle();
    if (!code?.active || (code.expires_at && code.expires_at < new Date().toISOString())) {
      throw new BookingError("That discount code isn't valid.");
    }
    discount = { kind: code.kind, value: code.amount };
    discountCodeId = code.id;
  }

  const quote = quoteCheckout({
    basePrice: yacht.charter_price,
    gratuityIncluded: yacht.gratuity_included,
    addOns: addOns.map(({ row, quantity }) => ({ name: row.name, unitPrice: row.unit_price, quantity })),
    discount,
  });

  const [listing, referring] = await Promise.all([
    brokerTerms(db, { id: yacht.listing_broker_id }),
    brokerTerms(db, { slug: req.referringBrokerSlug }),
  ]);
  const split = splitBooking(
    { ownerRate: yacht.owner_rate, chargedPrice: quote.boatSubtotal },
    listing,
    referring,
  );

  const { data: booking, error } = await db
    .from("bookings")
    .insert({
      yacht_id: yacht.id,
      customer_id: req.customerId,
      listing_broker_id: listing?.id ?? null,
      referring_broker_id: referring && referring.id !== listing?.id ? referring.id : null,
      charter_date: req.charterDate,
      guests: req.guests ?? null,
      owner_rate: yacht.owner_rate,
      list_price: yacht.charter_price,
      charged_price: quote.boatSubtotal,
      discount_code_id: discountCodeId,
      discount_amount: quote.discount,
      tax_amount: quote.boatTax + quote.addOnTax,
      gratuity_amount: quote.gratuity,
      add_on_total: quote.addOnSubtotal,
      total: quote.total,
      deposit_amount: quote.deposit,
      balance_due: quote.balance,
      listing_broker_payout: split.listingBrokerPayout,
      referring_broker_payout: split.referringBrokerPayout,
      booking_form: req.bookingForm,
    })
    .select("id")
    .single();
  if (error || !booking) throw new BookingError("Couldn't start the booking. Please try again.");

  const lines = addOns.filter((a) => a.quantity > 0);
  if (lines.length) {
    await db.from("booking_add_ons").insert(
      lines.map(({ row, quantity }) => ({
        booking_id: booking.id,
        add_on_id: row.id,
        quantity,
        unit_price: row.unit_price,
      })),
    );
  }

  return { bookingId: booking.id, yachtName: yacht.name, quote };
}
