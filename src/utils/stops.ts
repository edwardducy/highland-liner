import type { Stop } from "#shared/schemas";

export function getStopName(stops: Stop[] | undefined, slug: string): string {
  const stop = stops?.find((candidate) => candidate.slug === slug);
  return stop?.name ?? slug;
}
