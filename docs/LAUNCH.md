# Launching the website and app

One codebase serves both:

- **Website**: the Next.js app, deployed to a host such as Vercel.
- **App**: the same site installs as an app on phones and desktops (a
  Progressive Web App). It gets a home-screen icon, opens full screen without
  browser bars, has a bottom tab bar, and keeps already-visited pages
  available offline. Updates go live the moment the site deploys; there's no
  app-store review.

## 1. Put the website online (Vercel)

1. Create a Vercel account and import the `lokedout/Experience-yachts` GitHub
   repo. Vercel detects Next.js automatically.
2. Add the environment variables from `.env.example` (Project → Settings →
   Environment Variables):
   - `NEXT_PUBLIC_SITE_URL`: your domain, e.g. `https://experienceyachts.com`
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
     `SUPABASE_SERVICE_ROLE_KEY`: Supabase → Project Settings → API
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`: Stripe → Developers
3. Deploy. Every push to the main branch redeploys the site; every other
   branch gets its own preview URL.
4. Point the domain: Vercel → Project → Domains → add the domain and follow
   the DNS instructions from your registrar.

## 2. Connect the services

- **Supabase**: apply `supabase/migrations/` (after diffing against the live
  database, see README). Under Authentication → URL Configuration, set the
  Site URL to your domain and add `https://<domain>/auth/callback` as a
  redirect URL so sign-in links work.
- **Stripe**: add a webhook endpoint `https://<domain>/api/stripe/webhook` for
  `checkout.session.completed` and copy its signing secret into
  `STRIPE_WEBHOOK_SECRET`.
- **First admin**: sign in once, then in the Supabase SQL editor run
  `update public.profiles set role = 'admin' where id = '<your user id>';`.

## 3. Getting the app on a phone

The app only installs from the live HTTPS site.

- **iPhone (Safari)**: open the site → Share → **Add to Home Screen**.
- **Android (Chrome)**: an **Install** banner appears at the bottom of the
  site, or use the menu → **Install app**.
- **Desktop Chrome/Edge**: install icon in the address bar.

Phones show a small "Get the app" banner with these instructions the first
time someone visits; it stays dismissed once closed.

## 4. Optional later: App Store and Google Play listings

Being findable by searching the App Store / Play Store needs a store build.
The usual path for a site like this is to wrap it with **Capacitor** (Android
can also use a Trusted Web Activity). It needs:

- an Apple Developer account ($99/year) and a Google Play developer account
  ($25 once);
- app-store screenshots, a privacy policy and a support URL;
- native features that justify the app on iOS (Apple rejects apps that are
  only a website): push notifications for booking updates and chat replies
  are the natural fit.

Card payments are fine in-store: charters are real-world services, so Stripe
checkout is allowed (Apple's in-app purchase rules don't apply).

## Replacing the icon

The current icon is a placeholder sailboat. Replace `public/icons/logo.svg`
with the real logo (square, artwork centred) and run
`node scripts/generate-icons.mjs`.

## Fleet sync

`data/fleet.csv` (name, builder, length, marina, photos) is the source of the
fleet list. Pushing a change to it on `main` runs `.github/workflows/sync-fleet.yml`,
which adds new boats to Supabase **unpublished** and refreshes existing ones.
Set each new boat's price and publish it in the admin dashboard.
One-time setup: add repo secrets `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
Owner names, phones and wholesale rates are deliberately NOT in this file (public repo).
