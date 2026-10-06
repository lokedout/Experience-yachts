import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState, PageHeader } from "@/components/site-chrome";
import { getSessionProfile } from "@/lib/auth";
import { formatUsd } from "@/lib/domain/money";
import { createClient } from "@/lib/supabase/server";

// Hidden: not linked, not indexed, not in the sitemap.
export const metadata: Metadata = {
  title: "Wholesale rates",
  robots: { index: false, follow: false, nocache: true },
};

export default async function WholesalePage() {
  const profile = await getSessionProfile();
  if (!profile || (profile.role !== "broker" && profile.role !== "admin")) notFound();

  const supabase = await createClient();
  // The function itself enforces admin / granted-broker access.
  const { data: boats } = await supabase.rpc("wholesale_yachts");
  if (profile.role === "broker" && !boats?.length) notFound();

  return (
    <>
      <PageHeader
        title="Wholesale rates"
        intro="Flat rate per boat. No tax or gratuity added. List these at any price above the wholesale rate."
      />
      <div className="mx-auto max-w-7xl overflow-x-auto px-4 py-12 sm:px-6">
        {!boats?.length ? (
          <EmptyState>No boats have a wholesale rate yet.</EmptyState>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="py-2 pr-4 font-medium">Boat</th>
                <th className="py-2 pr-4 font-medium">Location</th>
                <th className="py-2 pr-4 font-medium">Length</th>
                <th className="py-2 pr-4 font-medium">Guests</th>
                <th className="py-2 pr-4 font-medium">Wholesale</th>
                <th className="py-2 font-medium">Gratuity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {boats.map((b: { id: string; name: string; location: string | null; length_ft: number | null; capacity: number | null; wholesale_rate: number; gratuity_included: boolean }) => (
                <tr key={b.id}>
                  <td className="py-2 pr-4 font-medium">{b.name}</td>
                  <td className="py-2 pr-4">{b.location}</td>
                  <td className="py-2 pr-4">{b.length_ft ? `${b.length_ft} ft` : ""}</td>
                  <td className="py-2 pr-4">{b.capacity}</td>
                  <td className="py-2 pr-4">{formatUsd(b.wholesale_rate)}</td>
                  <td className="py-2">{b.gratuity_included ? "Included" : "Not included"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
