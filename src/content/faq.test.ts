import { describe, expect, it } from "vitest";
import { FAQ_CATEGORIES, LAUNCH_FAQ } from "./faq";

describe("launch FAQ", () => {
  it("has unique slugs (they're used as page anchors)", () => {
    const slugs = LAUNCH_FAQ.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("only uses known categories", () => {
    const known = new Set(FAQ_CATEGORIES.map((c) => c.slug));
    expect(LAUNCH_FAQ.filter((f) => !known.has(f.category as never))).toEqual([]);
  });

  it("highlights the top questions", () => {
    expect(LAUNCH_FAQ.filter((f) => f.featured).length).toBeGreaterThanOrEqual(4);
  });

  it("links only to pages on this site", () => {
    for (const f of LAUNCH_FAQ) if (f.link) expect(f.link.href.startsWith("/")).toBe(true);
  });
});
