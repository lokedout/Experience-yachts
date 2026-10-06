/**
 * Launch FAQ. Shown until FAQ entries are managed in the database
 * (`faq_entries`); see src/lib/data/faq.ts.
 *
 * Featured questions are adapted from the YachtLife FAQ (yachtlife.com/faq),
 * with answers written for Experience Yachts. Every answer must describe how
 * this site actually works. Policies Josh hasn't set yet (balance due date,
 * cancellations, weather, what's included beyond each boat's amenities) are
 * deliberately not answered; they're tracked in docs/ROADMAP.md.
 */

export type FaqCategory = "booking" | "payments" | "on-board" | "extras" | "account";

export const FAQ_CATEGORIES: { slug: FaqCategory; title: string }[] = [
  { slug: "booking", title: "Booking" },
  { slug: "payments", title: "Payments & pricing" },
  { slug: "on-board", title: "On the day" },
  { slug: "extras", title: "Extras & special trips" },
  { slug: "account", title: "Accounts & rewards" },
];

export interface FaqEntry {
  slug: string;
  question: string;
  answer: string;
  category: FaqCategory | string;
  featured?: boolean;
  link?: { href: string; label: string };
}

export const LAUNCH_FAQ: FaqEntry[] = [
  // Featured: adapted from the YachtLife FAQ.
  {
    slug: "how-do-i-book",
    category: "booking",
    featured: true,
    question: "How do I book a yacht?",
    answer:
      "Browse the fleet and open any boat to see its photos, dock, amenities and price. Pick your date, add any sound or DJ extras, and pay a 50% deposit to secure the boat. Prefer to talk it through first? Send us a message and we'll help you choose.",
    link: { href: "/fleet", label: "Browse the fleet" },
  },
  {
    slug: "when-is-payment-collected",
    category: "payments",
    featured: true,
    question: "When is my payment collected, and is it refundable?",
    answer:
      "You pay a deposit when you book: half of the charter price plus tax on that half, and half of any extras plus their tax. The rest makes up your balance: the other half of the charter price and its tax, the other half of any extras and their tax, and the 15% gratuity. Your charter agreement sets out when the balance is due and the terms for cancellations and refunds.",
  },
  {
    slug: "extra-fees",
    category: "payments",
    featured: true,
    question: "Are there any extra fees?",
    answer:
      "Checkout shows every charge before you pay: the charter price, 7% sales tax, a 15% gratuity (left off for boats whose price already includes it) and any extras you've added. Catering, drinks and other custom orders are priced separately once you've agreed them with us.",
  },
  {
    slug: "card-details-saved",
    category: "payments",
    featured: true,
    question: "Do you save my card details?",
    answer:
      "No. You pay on Stripe's secure checkout page, so your card details go straight to Stripe and never reach our servers. We don't keep a card on file.",
  },
  {
    slug: "payment-security",
    category: "payments",
    featured: true,
    question: "Is my payment information safe?",
    answer:
      "Yes. Card payments are processed by Stripe, which is certified as a PCI Level 1 Service Provider, the highest level of security certification in the payments industry. Because we never store your card number, there's no card data on our systems to steal.",
  },
  {
    slug: "whats-included",
    category: "on-board",
    featured: true,
    question: "What's included in the charter price?",
    answer:
      "The boat for your charter, plus everything listed under Amenities on its page. Each boat page also shows how many guests it takes and whether gratuity is already included. Sound systems, a DJ, catering, drinks and a chef aboard can all be added.",
    link: { href: "/fleet", label: "Compare boats" },
  },

  // Booking
  {
    slug: "talk-before-booking",
    category: "booking",
    question: "Can I talk to someone before I book?",
    answer:
      "Of course. Send us a message with your date, group size and what you have in mind, and we'll reply by email with options.",
    link: { href: "/contact", label: "Send us a message" },
  },
  {
    slug: "availability",
    category: "booking",
    question: "How do I know if a boat is free on my date?",
    answer:
      "Each boat's page lists the dates it's already booked, and the booking form won't let you pay for a date that's taken.",
  },
  {
    slug: "after-booking",
    category: "booking",
    question: "What happens after I book?",
    answer:
      "Once your deposit goes through, we email you your charter agreement to sign online, along with your invoice. If you'd like catering or drinks, tell us and we'll arrange them with you.",
  },
  {
    slug: "account-needed",
    category: "booking",
    question: "Do I need an account to book?",
    answer:
      "No. You can book with just your name and email. Signing in lets you see your upcoming and past bookings, the boats you've saved and any referral credit.",
  },

  // Payments
  {
    slug: "gratuity",
    category: "payments",
    question: "How does gratuity work?",
    answer:
      "A 15% gratuity is added to the charter price and collected with your balance, not your deposit. Some boats already include gratuity in their price; their pages say so, and you won't be charged it twice. Extras such as the audio package or a DJ carry no gratuity.",
  },
  {
    slug: "discount-codes",
    category: "payments",
    question: "Can I use a discount code?",
    answer: "Yes. Enter your code in the booking form and it's applied when you check out.",
  },

  // On the day
  {
    slug: "where-to-board",
    category: "on-board",
    question: "Where do I board?",
    answer:
      "Every boat has a home dock, in areas such as North Miami, Fort Lauderdale and Coconut Grove. Each boat's page shows its dock on a map, along with nearby sandbars and waterfront restaurants.",
  },
  {
    slug: "group-size",
    category: "on-board",
    question: "How many guests can I bring?",
    answer:
      "It depends on the boat: each boat's page lists its guest limit. For groups of more than 13, ask us about a corporate charter.",
  },
  {
    slug: "food-and-drinks",
    category: "on-board",
    question: "Can you arrange food and drinks?",
    answer:
      "Yes. Choose from platters (including sushi and cheese), drinks packages, or grocery stocking from Publix or Whole Foods. Tell us what you'd like, and we'll confirm the price and send you a payment link. Nothing is charged at checkout.",
    link: { href: "/catering", label: "See catering" },
  },
  {
    slug: "where-to-go",
    category: "on-board",
    question: "Where can we go on the water?",
    answer:
      "Popular choices are the Haulover and Key Biscayne sandbars, and waterfront restaurants with their own docks, such as Sea Spice, Kiki and Regatta Grove. Our destinations guide has the full list.",
    link: { href: "/experiences", label: "Read the guide" },
  },

  // Extras & special trips
  {
    slug: "music-and-dj",
    category: "extras",
    question: "Can I add music or a DJ?",
    answer:
      "Yes, when you book. The audio package (2 QSC K12.2 speakers and a QSC KS112 subwoofer) is $1,000, extra speakers are $300 each up to 6 speakers in total, a Pioneer XDJ-AZ DJ deck is $400, the alternate DJ setup (2 CDJ-3000 players and a V10 mixer) is $800, and a DJ starts at $100 an hour. Extras are taxed at 7% but carry no gratuity, and half is paid with your deposit.",
  },
  {
    slug: "multi-day",
    category: "extras",
    question: "Do you offer overnight or multi-day trips?",
    answer:
      "Yes: to the Bahamas, the Florida Keys, or overnight stays aboard at spots around Miami. Multi-day trips are quoted per request, so pick an itinerary and we'll send you a custom quote.",
    link: { href: "/contact?topic=multi_day", label: "Request a quote" },
  },
  {
    slug: "chef-aboard",
    category: "extras",
    question: "Can we have a chef on board?",
    answer:
      "Yes. A chef can come aboard to run a live sushi bar with hand rolls or an oyster station. It's quoted case by case.",
    link: { href: "/contact?topic=chef_dining", label: "Ask about a chef" },
  },
  {
    slug: "events",
    category: "extras",
    question: "Do you host corporate events, weddings and parties?",
    answer:
      "Yes: corporate charters for groups over 13, events and brand activations, bachelorette parties and weddings. Tell us about your event and we'll put together options.",
    link: { href: "/contact", label: "Plan an event" },
  },
  {
    slug: "car-rentals",
    category: "extras",
    question: "Do you rent cars too?",
    answer: "Yes. We have luxury and exotic cars to pair with your yacht day. Message us to reserve one.",
    link: { href: "/cars", label: "See the cars" },
  },

  // Accounts & rewards
  {
    slug: "referral-credit",
    category: "account",
    question: "How do referral credits work?",
    answer:
      "You can get a referral code for a specific boat to share with friends. When a friend signs up with your code, you earn credit on that boat, and your account shows your credit boat by boat.",
  },
];
