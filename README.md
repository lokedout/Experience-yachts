# Experience Yachts

Marketplace platform for Experience Yachts (Miami yacht charters): public SEO
site, direct booking with Stripe, and role-based dashboards for customers,
owners, brokers and admin. Built with Next.js (App Router) on the existing
Supabase backend.

It's also an installable app (PWA) on iPhone, Android and desktop; see
[`docs/LAUNCH.md`](docs/LAUNCH.md) for putting the website online and
getting the app on phones.

Spec: "Experience Yachts — Full Platform Spec (for Claude Code)" (Claude Doc).
Status and open questions: [`docs/ROADMAP.md`](docs/ROADMAP.md).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in Supabase + Stripe keys
npm run dev
```

The site renders without env vars (empty states), so UI work doesn't need a
database.

| Script              | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Dev server on http://localhost:3000  |
| `npm test`          | Unit tests (pricing, commissions…)   |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | TypeScript (run `npx next typegen` first on a fresh clone) |
| `npm run build`     | Production build                     |

## Database

`supabase/migrations/` holds the schema, row-level security and seed add-ons.
It is additive (`if not exists`) because the live project already has a
`yachts` table from the Webflow migration — diff it against production
(`supabase db diff`) before applying.

After applying, promote the first admin in the SQL editor:

```sql
update public.profiles set role = 'admin' where id = '<josh auth user id>';
```

Stripe: point a webhook at `/api/stripe/webhook` for
`checkout.session.completed`.

## Layout

```
src/lib/domain/      Pure business rules (integer cents) + tests:
                     pricing.ts      tax, gratuity, deposit, add-ons, discounts
                     commissions.ts  3 broker types, split payouts, quote floor
                     geo.ts          dock → nearby sandbars/restaurants
src/lib/booking.ts   Server-side repricing + pending booking creation
src/lib/auth.ts      Session + role lookup, requireRole()
src/proxy.ts         Session refresh, /dashboard gate, ?ref= broker cookie
src/components/app-shell.tsx  Phone tab bar, install banner, service worker
public/sw.js         Service worker (offline pages, asset cache)
src/app/             Pages (public site, dashboards, wholesale, API routes)
supabase/migrations  Schema + RLS
```

### Access model

- `profiles.role` (customer / owner / broker / admin) picks the dashboard
  shell; RLS keyed on `auth.uid()` and role decides which rows come back.
- The raw `yachts` table holds `owner_rate` and `wholesale_rate`, so the
  public reads the `yachts_public` view instead.
- Owners have full CRUD on their own boats; a trigger keeps charter price,
  wholesale rate, pinning and broker assignment admin-only.
- The wholesale page 404s for anyone who isn't admin or a broker Josh has
  granted access. It isn't linked, indexed, in the sitemap or in robots.txt.
