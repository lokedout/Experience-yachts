import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return <div className="mx-auto max-w-6xl px-4 pt-8">{children}</div>;
}
