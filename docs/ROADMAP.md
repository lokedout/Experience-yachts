# Roadmap & open questions

Tracks the platform spec against what's in this repo.

## Built (phase 1 foundation)

- **Schema + RLS** for every table in the spec's data model, plus the implied
  ones (discount codes, referral codes/credits, add-ons, itineraries,
  restaurants as `destinations.kind`, inquiries, payments/payment links,
  external charters, blog posts, chat). Verified against Postgres: idempotent
  re-run, owner/customer/admin row visibility, role self-escalation blocked,
  admin-only yacht columns, wholesale gating, referral credit on signup.
- **Pricing engine**: 7% tax, 15% gratuity (skipped when the boat includes
  it), 50% deposit + its tax, add-ons taxed without gratuity and split 50/50.
- **Commission engine**: margin-percent, flat-fee and markup brokers;
  independent listing + referring payouts; broker quote floor = wholesale rate.
- **Public pages** with metadata, canonical URLs, JSON-LD (LocalBusiness,
  Product/Offer, FAQPage), sitemap and robots: landing (top boats + fleet
  preview + search), fleet (search, length/price/location filters), boat page
  (photos, dock map, nearby places with distance, availability, booking),
  experiences & destinations (all six sections), FAQ, catering, car rentals.
- **FAQ page** (`/faq`): highlighted "Top questions" (adapted from the
  YachtLife FAQ, answers written for this site) plus questions grouped by
  topic. Uses published `faq_entries` once any exist (with `category` and
  `featured`), otherwise the launch FAQ in `src/content/faq.ts`.
- **Direct booking**: server reprices from the DB, checks the calendar,
  records broker split, Stripe Checkout for the deposit, webhook marks it paid.
- **Dashboards**: customer (upcoming/past bookings, saved boats, per-boat
  referral credit), owner (edit/add/remove boats, incoming charters), broker
  (earnings, rate, client charters, discount codes, off-site charter upload,
  negotiated-price Stripe payment links), admin (broker rates/approval/
  wholesale access, boat pricing + top-boat pinning, signups/roles, all
  discount codes).
- **Hidden wholesale page** for granted brokers.
- **Full site layout**: sticky header with mobile menu, four-column footer,
  full landing page (hero search, top boats, how it works, fleet, experiences,
  destinations, dock & dine, multi-day, extras, car rentals, call to action),
  redesigned fleet (filter sidebar incl. guests), boat page (gallery, specs,
  sticky booking), sectioned experiences guide, and a contact page that saves
  quote requests to `inquiries`. Illustrated placeholders stand in for photos;
  sample boats show only while Supabase isn't connected (never indexed).
- **Installable app (PWA)**: manifest and icons, service worker (cached
  pages offline, `/offline` fallback, signed-in areas never cached), phone
  bottom tab bar, "Get the app" banner. Launch steps: `docs/LAUNCH.md`.

## Next up

1. **Customer chat widget**: AI layer answering from `faq_entries` + fleet
   search, escalation to a dedicated Twilio number with replies relayed into
   the same thread; broker ↔ client chat in the broker dashboard; admin view of
   every conversation.
2. **Booking confirmation**: Adobe Acrobat Sign agreement + Stripe invoice
   (description auto-filled from `bookings.booking_form`) triggered from the
   Stripe webhook.
3. **Google Calendar sync** for site bookings and broker-uploaded charters.
4. **Balance collection** and broker payment links for custom orders
   (catering, drinks) — table and Stripe plumbing exist (`payment_links`).
5. **Claude-assisted yacht intake**: spec sheet/PDF → validated `yachts` row.
6. **Admin**: blog post CRUD, chat review, owner approval of new listings,
   content editors for FAQ/cars/catering/destinations.
7. **Boat page map**: swap the OpenStreetMap embed for an interactive map with
   pins for every nearby sandbar and restaurant (Mapbox/Leaflet).
8. Real photography for the hero and experience tiles (currently
   illustrations), the real logo, and the business phone/email in the footer.
9. Favorite button, referral code generation per boat, inquiry forms for
   multi-day and chef dining.
10. **Data**: reconcile with the live `yachts` table (72 migrated, 76 live),
   write destination/restaurant copy and coordinates, and fold any questions
   from the current site's FAQ into the launch FAQ.

Later: automated daily blog (parked per spec); App Store / Google Play
builds via Capacitor with push notifications (see `docs/LAUNCH.md`).

## Open questions for Josh

| Topic | Question | Current assumption in code |
| --- | --- | --- |
| Markup broker | Does a markup-on-owner-rate broker book through the platform at all? | Supported; payout = charged price − owner rate |
| Balance | When is the remaining balance due? (YachtLife collects it 7 days before day charters and 30 days before multi-day trips.) | Stored as `balance_due`; no collection yet. FAQ says the charter agreement sets the due date |
| Cancellations | Cancellation and refund terms | FAQ says the charter agreement sets them |
| Weather | What happens if weather cancels a charter? | Not covered on the FAQ |
| Inclusions | Is a captain/crew included on every boat? Fuel, water, insurance? | FAQ points to each boat's Amenities; landing page says "Captain & crew included", which needs confirming |
| Own food & drink | Can guests bring their own food and alcohol? | Not covered on the FAQ |
| Card fee | Charge a card fee (YachtLife adds 3%)? | No card fee; FAQ says checkout shows every charge |
| Gratuity included | How are gratuity-included boats charged? | No gratuity line added for those boats |
| Discount codes | Percent, flat, or either? | Either (`kind`) |
| Broker codes | Can broker codes push price below their wholesale rate? | Not enforced yet |
| Discounts | Do codes apply to add-ons, and is gratuity on the discounted price? | Boat price only; tax & gratuity after discount |
| Referral credit | How much is a referral worth, and how is it redeemed? | Credit rows recorded at $0 per signup |
| Wholesale rate | Own column or derived from owner rate? | Own `wholesale_rate` column, set by admin |
| Agreement | Charter agreement template / legal content | — |
