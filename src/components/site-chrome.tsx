import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

const NAV = [
  { href: "/fleet", label: "Fleet" },
  { href: "/experiences", label: "Experiences" },
  { href: "/catering", label: "Catering" },
  { href: "/cars", label: "Car rentals" },
  { href: "/faq", label: "Q&A" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {SITE_NAME}
        </Link>
        <nav aria-label="Main" className="hidden gap-6 text-sm sm:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-muted hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/dashboard" className="hidden rounded-full border border-line px-4 py-1.5 text-sm sm:inline-flex">
          Account
        </Link>
      </div>
      <nav aria-label="Main mobile" className="flex gap-4 overflow-x-auto px-4 pb-3 text-sm sm:hidden">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className="whitespace-nowrap text-muted">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} {SITE_NAME}. Miami, Florida.</p>
        <p>
          <Link href="/experiences">Destinations guide</Link> · <Link href="/faq">Q&amp;A</Link>
        </p>
      </div>
    </footer>
  );
}

export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-6">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-muted">{intro}</p>}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">{children}</p>
  );
}
