import { describe, expect, it } from "vitest";
import { distanceNm, nearest } from "./geo";

const haulover = { lat: 25.9031, lng: -80.1208 };
const keyBiscayne = { lat: 25.7449, lng: -80.1748 };

describe("geo", () => {
  it("measures distance in nautical miles", () => {
    expect(distanceNm(haulover, keyBiscayne)).toBeCloseTo(9.9, 0);
    expect(distanceNm(haulover, haulover)).toBe(0);
  });

  it("sorts points nearest-first and skips ones without coordinates", () => {
    const dock = { lat: 25.89, lng: -80.13 }; // near Haulover
    const result = nearest(dock, [
      { name: "kb", ...keyBiscayne },
      { name: "none", lat: null, lng: null },
      { name: "haulover", ...haulover },
    ]);
    expect(result.map((r) => r.name)).toEqual(["haulover", "kb"]);
  });
});
