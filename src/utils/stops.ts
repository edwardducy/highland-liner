import type { Stop } from "#shared/schemas";

export function getStopName(stops: Stop[] | undefined, slug: string): string {
  const stop = stops?.find((candidate) => candidate.slug === slug);
  return stop?.name ?? slug;
}

type MapLocation = {
  latitude: number;
  longitude: number;
};

export function getMapLink(location: MapLocation): string {
  return `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
}

const TERMINAL_SUFFIX = " Terminal";

export function getPlaceName(stopName: string): string {
  if (stopName.endsWith(TERMINAL_SUFFIX)) {
    return stopName.slice(0, -TERMINAL_SUFFIX.length);
  }

  return stopName;
}
