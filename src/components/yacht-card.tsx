import Link from "next/link";
import type { PublicYacht } from "@/lib/data/yachts";
import { formatUsd } from "@/lib/domain/money";

export function YachtCard({ yacht }: { yacht: PublicYacht }) {
  const href = yacht.slug ? `/yachts/${yacht.slug}` : "/fleet";
  const photo = yacht.photos[0];
  return (
    <Link href={href} className="group block overflow-hidden rounded-xl border border-line">
      <div className="aspect-[4/3] bg-sand">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- photo hosts vary (Webflow CDN, Supabase storage)
          <img src={photo} alt={yacht.name} loading="lazy" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium group-hover:underline">{yacht.name}</h3>
        <p className="mt-1 text-sm text-muted">
          {[yacht.length_ft && `${yacht.length_ft} ft`, yacht.capacity && `${yacht.capacity} guests`, yacht.location]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {yacht.charter_price != null && (
          <p className="mt-2 text-sm">
            From <span className="font-semibold">{formatUsd(yacht.charter_price)}</span>
          </p>
        )}
      </div>
    </Link>
  );
}

export function YachtGrid({ yachts }: { yachts: PublicYacht[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {yachts.map((y) => (
        <YachtCard key={y.id} yacht={y} />
      ))}
    </div>
  );
}
