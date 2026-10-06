import Link from "next/link";
import { SeaScene } from "@/components/art";
import type { PublicYacht } from "@/lib/data/yachts";
import { formatUsd } from "@/lib/domain/money";

/** Stable illustration variant per boat so cards don't all look alike. */
export function artVariant(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export function YachtImage({ yacht, className = "", eager = false }: { yacht: PublicYacht; className?: string; eager?: boolean }) {
  const photo = yacht.photos[0];
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- photo hosts vary (Webflow CDN, Supabase storage)
      <img src={photo} alt={yacht.name} loading={eager ? "eager" : "lazy"} className={`h-full w-full object-cover ${className}`} />
    );
  }
  return <SeaScene variant={artVariant(yacht.id)} className={`h-full w-full ${className}`} label={yacht.name} />;
}

export function YachtCard({ yacht }: { yacht: PublicYacht }) {
  const href = yacht.slug ? `/yachts/${yacht.slug}` : "/fleet";
  return (
    <Link
      href={href}
      className="group block overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <YachtImage yacht={yacht} className="transition duration-500 group-hover:scale-105" />
        {yacht.location && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[#0f1b2d] backdrop-blur">
            {yacht.location}
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl font-semibold">{yacht.name}</h3>
          {yacht.length_ft && <span className="text-sm text-muted">{yacht.length_ft} ft</span>}
        </div>
        <p className="mt-1 text-sm text-muted">
          {yacht.capacity ? `Up to ${yacht.capacity} guests` : "Private charter"}
          {yacht.gratuity_included ? " · gratuity included" : ""}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          {yacht.charter_price != null ? (
            <p className="text-sm">
              From <span className="text-lg font-semibold">{formatUsd(yacht.charter_price)}</span>
            </p>
          ) : (
            <p className="text-sm text-muted">Price on request</p>
          )}
          <span className="text-sm font-medium text-ocean group-hover:underline">View boat →</span>
        </div>
      </div>
    </Link>
  );
}

export function YachtGrid({ yachts, narrow = false }: { yachts: PublicYacht[]; narrow?: boolean }) {
  return (
    <div className={`grid gap-6 sm:grid-cols-2 ${narrow ? "xl:grid-cols-3" : "lg:grid-cols-3"}`}>
      {yachts.map((y) => (
        <YachtCard key={y.id} yacht={y} />
      ))}
    </div>
  );
}
