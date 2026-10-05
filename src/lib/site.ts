export const SITE_NAME = "Experience Yachts";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_DESCRIPTION =
  "Luxury yacht charters in Miami — sandbar days, sunset cruises, multi-day trips to the Bahamas and the Keys.";

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Serialize JSON-LD safely for a <script> tag (escapes `<`). */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
