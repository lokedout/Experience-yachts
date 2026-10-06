import type { MetadataRoute } from "next";
import { listYachts, usingSampleData } from "@/lib/data/yachts";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["/", "/fleet", "/experiences", "/faq", "/catering", "/cars"].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.8,
  }));
  // Sample boats (no database connected) never go in the sitemap.
  const yachts = (usingSampleData ? [] : await listYachts().catch(() => []))
    .filter((y) => y.slug)
    .map((y) => ({ url: absoluteUrl(`/yachts/${y.slug}`), changeFrequency: "weekly" as const, priority: 0.7 }));
  return [...statics, ...yachts];
}
