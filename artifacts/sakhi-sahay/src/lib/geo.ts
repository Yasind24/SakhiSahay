export interface Coordinates {
  lat: number;
  lon: number;
}

export function distanceInKm(a: Coordinates, b: Coordinates): number {
  const earthRadiusKm = 6371;
  const latDelta = toRadians(b.lat - a.lat);
  const lonDelta = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const haversine =
    Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(lonDelta / 2) * Math.sin(lonDelta / 2);

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function closestCentre<T extends Coordinates>(origin: Coordinates, centres: readonly T[]) {
  let nearest: (T & { distanceKm: number }) | undefined;
  for (const centre of centres) {
    const distanceKm = distanceInKm(origin, centre);
    if (!nearest || distanceKm < nearest.distanceKm) nearest = { ...centre, distanceKm };
  }
  return nearest;
}

export function googleMapsDirectionsUrl(destination: Coordinates): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${destination.lat},${destination.lon}`,
    travelmode: "driving",
  });

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function googleMapsSearchUrl(destination: Coordinates): string {
  const params = new URLSearchParams({
    api: "1",
    query: `${destination.lat},${destination.lon}`,
  });

  return `https://www.google.com/maps/search/?${params.toString()}`;
}

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}
