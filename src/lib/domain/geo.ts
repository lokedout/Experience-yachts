export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_NM = 3440.065;

/** Great-circle distance in nautical miles. */
export function distanceNm(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.sqrt(h));
}

/** Points of interest sorted by distance from a dock, nearest first. */
export function nearest<T extends { lat: number | null; lng: number | null }>(
  from: LatLng,
  points: T[],
  limit = 6,
): (T & { distanceNm: number })[] {
  return points
    .filter((p): p is T & LatLng => p.lat != null && p.lng != null)
    .map((p) => ({ ...p, distanceNm: distanceNm(from, p) }))
    .sort((x, y) => x.distanceNm - y.distanceNm)
    .slice(0, limit);
}
