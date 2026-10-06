import Link from "next/link";
import { Logo } from "@/components/brand";
import { SeaScene } from "@/components/art";
import { SITE_NAME } from "@/lib/site";

const NAV = [
  { href: "/fleet", label: "Fleet" },
  { href: "/experiences", label: "Experiences" },
  { href: "/experiences#destinations", label: "Destinations" },
  { href: "/catering", label: "Catering" },
  { href: "/cars", label: "Car rentals" },
  { href: "/faq", label: "Q&A" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 text-sm lg:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-muted transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/contact" className="hidden px-3 py-2 text-sm text-muted hover:text-foreground sm:block">
            Contact
          </Link>
          <Link href="/dashboard" className="hidden px-3 py-2 text-sm text-muted hover:text-foreground sm:block">
            Sign in
          </Link>
          <Link
            href="/fleet"
            className="hidden rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink shadow-sm transition hover:opacity-90 sm:block"
          >
            Book a charter
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

/** Full menu on phones and tablets; works without JavaScript. */
function MobileMenu() {
  return (
    <details className="group relative lg:hidden">
      <summary
        className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-line [&::-webkit-details-marker]:hidden"
        aria-label="Menu"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
          <path d="M6 6l12 12M18 6L6 18" className="hidden group-open:block" />
        </svg>
      </summary>
      <nav
        aria-label="Menu"
        className="absolute right-0 top-12 w-64 rounded-2xl border border-line bg-surface p-2 shadow-xl"
      >
        {[...NAV, { href: "/contact", label: "Contact" }, { href: "/dashboard", label: "Sign in" }].map((item) => (
          <Link key={item.href} href={item.href} className="block rounded-lg px-3 py-2.5 text-sm hover:bg-sand">
            {item.label}
          </Link>
        ))}
        <Link
          href="/fleet"
          className="mt-2 block rounded-full bg-accent px-4 py-2.5 text-center text-sm font-medium text-accent-ink"
        >
          Book a charter
        </Link>
      </nav>
    </details>
  );
}

const FOOTER_COLUMNS = [
  {
    title: "Charters",
    links: [
      { href: "/fleet", label: "Full fleet" },
      { href: "/experiences#multi-day", label: "Multi-day trips" },
      { href: "/experiences#activities", label: "Corporate & events" },
      { href: "/experiences#audio-dj", label: "Audio & DJ add-ons" },
    ],
  },
  {
    title: "Explore Miami",
    links: [
      { href: "/experiences#destinations", label: "Sandbars & destinations" },
      { href: "/experiences#dining", label: "Dock & dine" },
      { href: "/experiences#chef-dining", label: "Chef dining aboard" },
      { href: "/experiences#activities", label: "Water sports" },
    ],
  },
  {
    title: "More",
    links: [
      { href: "/catering", label: "Catering & drinks" },
      { href: "/cars", label: "Luxury car rentals" },
      { href: "/faq", label: "Questions & answers" },
      { href: "/contact", label: "Contact us" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/dashboard", label: "My bookings" },
      { href: "/login", label: "Sign in" },
      { href: "/dashboard/owner", label: "Boat owners" },
      { href: "/dashboard/broker", label: "Brokers" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-navy text-white/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              Private yacht charters in Miami: sandbar days, sunset cruises, dock-and-dine and trips to the Bahamas
              and the Keys.
            </p>
          </div>
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-white">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-white/60 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. Miami, Florida.
          </p>
          <p>Prices shown before 7% tax and 15% gratuity unless noted.</p>
        </div>
      </div>
    </footer>
  );
}

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

/** Page-top band used by every inner page. */
export function PageHeader({
  title,
  intro,
  eyebrow,
  variant = 0,
  children,
}: {
  title: string;
  intro?: string;
  eyebrow?: string;
  variant?: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden bg-navy text-white">
      <SeaScene variant={variant} boat={false} className="absolute inset-0 h-full w-full opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
      <Container className="relative py-14 sm:py-20">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-base text-white/80 sm:text-lg">{intro}</p>}
        {children}
      </Container>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  action,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ocean">{eyebrow}</p>}
        <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">{title}</h2>
        {intro && <p className="mt-3 max-w-2xl text-muted">{intro}</p>}
      </div>
      {action && (
        <Link href={action.href} className="shrink-0 text-sm font-medium text-ocean hover:underline">
          {action.label} →
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">{children}</p>
  );
}

export function SampleDataNotice() {
  return (
    <p className="mb-6 rounded-xl bg-sea-foam px-4 py-3 text-sm">
      <strong>Preview:</strong> these are sample boats. Your real fleet appears here once the site is connected to
      Supabase.
    </p>
  );
}
