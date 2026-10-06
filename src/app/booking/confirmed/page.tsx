import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Booking confirmed", robots: { index: false } };

export default function BookingConfirmedPage() {
  return (
    <>
      <PageHeader
        title="You're booked"
        intro="Your deposit is in. Your charter agreement and invoice are on their way to your inbox."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p>
          Want catering, drinks or a chef aboard? <Link href="/catering" className="underline">See options</Link> and
          we&apos;ll arrange it with you.
        </p>
      </div>
    </>
  );
}
