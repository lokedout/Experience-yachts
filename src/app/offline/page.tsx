import type { Metadata } from "next";
import { PageHeader } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

export default function OfflinePage() {
  return (
    <PageHeader
      title="You're offline"
      intro="Reconnect to browse boats and book. Pages you've already opened are still available."
    />
  );
}
