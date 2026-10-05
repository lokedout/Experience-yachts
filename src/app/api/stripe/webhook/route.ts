import type Stripe from "stripe";
import { stripe } from "@/lib/payments/stripe";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Stripe → booking state. Point a Stripe webhook at /api/stripe/webhook with
 * `checkout.session.completed`.
 *
 * Follow-ups that hang off a paid deposit (see docs/ROADMAP.md): send the
 * charter agreement via Adobe Acrobat Sign, issue the Stripe invoice, and add
 * the booking to Google Calendar.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Webhook not configured", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = session.metadata?.booking_id;
    if (bookingId && session.payment_status === "paid" && session.metadata?.kind === "deposit") {
      const db = createServiceClient();
      const paymentIntent =
        typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
      // Unique payment_intent id makes webhook retries idempotent.
      const { error } = await db.from("payments").insert({
        booking_id: bookingId,
        stripe_payment_intent_id: paymentIntent,
        amount: session.amount_total ?? 0,
        kind: "deposit",
      });
      if (error && error.code !== "23505") return new Response("DB error", { status: 500 });
      await db
        .from("bookings")
        .update({ deposit_paid: true, status: "deposit_paid", stripe_checkout_session_id: session.id })
        .eq("id", bookingId)
        .eq("status", "pending");
    }
  }

  return Response.json({ received: true });
}
