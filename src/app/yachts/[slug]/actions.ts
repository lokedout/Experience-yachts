"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { BookingError, createPendingBooking } from "@/lib/booking";
import { REFERRAL_COOKIE } from "@/lib/referral";
import { stripe } from "@/lib/payments/stripe";
import { SITE_URL } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface BookState {
  error?: string;
}

export async function startBooking(_prev: BookState, form: FormData): Promise<BookState> {
  if (!isSupabaseConfigured) return { error: "This is a sample boat — booking opens once the site is connected." };
  const slug = String(form.get("slug") ?? "");
  const addOns: Record<string, number> = {};
  for (const [key, value] of form.entries()) {
    if (key.startsWith("addon:")) addOns[key.slice(6)] = Number(value) || 0;
  }

  const profile = await getSessionProfile();
  const cookieStore = await cookies();
  const bookingForm = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? profile?.email ?? ""),
    phone: String(form.get("phone") ?? ""),
    notes: String(form.get("notes") ?? ""),
  };

  let checkoutUrl: string;
  try {
    const { bookingId, yachtName, quote } = await createPendingBooking({
      slug,
      charterDate: String(form.get("date") ?? ""),
      guests: Number(form.get("guests")) || undefined,
      addOns,
      discountCode: String(form.get("discount") ?? "") || undefined,
      customerId: profile?.id ?? null,
      referringBrokerSlug: cookieStore.get(REFERRAL_COOKIE)?.value ?? null,
      bookingForm,
    });

    const origin = (await headers()).get("origin") ?? SITE_URL;
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_email: bookingForm.email || undefined,
      client_reference_id: bookingId,
      metadata: { booking_id: bookingId, kind: "deposit" },
      payment_intent_data: { metadata: { booking_id: bookingId, kind: "deposit" } },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: quote.deposit,
            product_data: {
              name: `Deposit — ${yachtName} on ${String(form.get("date"))}`,
              description: "50% of the charter and add-ons plus tax. Gratuity and the rest are due later.",
            },
          },
        },
      ],
      success_url: `${origin}/booking/confirmed?booking=${bookingId}`,
      cancel_url: `${origin}/yachts/${slug}`,
    });
    if (!session.url) throw new BookingError("Payment could not be started.");
    checkoutUrl = session.url;
  } catch (e) {
    if (e instanceof BookingError) return { error: e.message };
    console.error("startBooking failed", e);
    return { error: "Something went wrong starting checkout. Please try again or message us." };
  }
  redirect(checkoutUrl);
}
