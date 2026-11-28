import { ChevronRight, MapPin } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { type TripSearchQuery, TripSearchQuerySchema } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { TripRow } from "@/components/TripRow";
import { getSearchPath, TripSearchFields } from "@/components/TripSearchFields";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStops } from "@/queries/stops";
import { useTripSearch } from "@/queries/trips";
import { getPlaceName, getStopName } from "@/utils/stops";
import { addDaysToDate, formatDayInWords, formatMonthAndDay } from "@/utils/time";
import { getDepartureTime } from "@/utils/trips";

export function TripResultsPage() {
  const [searchParams] = useSearchParams();

  const parsed = TripSearchQuerySchema.safeParse({
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
    date: searchParams.get("date") ?? "",
  });

  if (!parsed.success) {
    return (
      <PageMessage title="This search link isn't complete">
        Choose where you're going and when, then search again.
      </PageMessage>
    );
  }

  return <TripResults search={parsed.data} />;
}

function TripResults({ search }: { search: TripSearchQuery }) {
  const stops = useStops();
  const trips = useTripSearch(search);
  const today = getPhilippineDate(Date.now());

  const fromStop = stops.data?.find((stop) => stop.slug === search.from);
  const fromPlace = getPlaceName(getStopName(stops.data, search.from));
  const toPlace = getPlaceName(getStopName(stops.data, search.to));
  const seatsQuery = new URLSearchParams({ from: search.from, to: search.to });
  const dayInWords = formatDayInWords(search.date);
  const nextDate = addDaysToDate(search.date, 1);

  const sortedTrips = trips.isSuccess
    ? [...trips.data].sort((first, second) =>
        getDepartureTime(first).localeCompare(getDepartureTime(second)),
      )
    : [];

  return (
    <div>
      <PageTitle title={`${fromPlace} to ${toPlace}`} />

      <div className="bg-brand-900">
        <div className="mx-auto max-w-6xl px-4 pt-2 pb-5">
          {stops.isSuccess ? (
            <TripSearchFields
              key={`${search.from}-${search.to}-${search.date}`}
              stops={stops.data}
              search={search}
              today={today}
            />
          ) : (
            <Skeleton className="h-30 rounded-xl bg-white/10 md:h-14" />
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-7 pb-16">
        <div className="mb-5">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            {getHeading(trips.data?.length, dayInWords)}
          </h1>
          {fromStop !== undefined && (
            <div className="mt-2 flex gap-2 text-sm">
              <MapPin size={16} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
              <div>
                <p className="font-medium text-slate-900">Board at {fromStop.name}</p>
                {fromStop.address !== "" && <p className="text-slate-600">{fromStop.address}</p>}
              </div>
            </div>
          )}
        </div>

        {trips.isPending && (
          <div
            role="status"
            className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/5"
          >
            <span className="sr-only">Loading trips</span>
            <TripRowSkeleton />
            <TripRowSkeleton />
            <TripRowSkeleton />
          </div>
        )}

        {trips.isError && (
          <div className="flex flex-col items-start gap-3 rounded-2xl bg-white p-6 ring-1 ring-slate-900/5">
            <p className="text-slate-700">{trips.error.message}</p>
            <Button variant="outline" onClick={() => trips.refetch()}>
              Try again
            </Button>
          </div>
        )}

        {trips.isSuccess && sortedTrips.length === 0 && (
          <div className="flex flex-col items-start gap-4 rounded-2xl bg-white p-6 ring-1 ring-slate-900/5">
            <p className="text-slate-700">There are no buses on this route that day.</p>
            <Link
              to={getSearchPath({ ...search, date: nextDate })}
              className={buttonVariants({ className: "bg-brand-700 hover:bg-brand-800" })}
            >
              See {formatMonthAndDay(nextDate)}
            </Link>
          </div>
        )}

        {sortedTrips.length > 0 && (
          <ul className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/5">
            {sortedTrips.map((trip) => (
              <li key={trip.id} className="border-t border-slate-200 first:border-t-0">
                <TripRow trip={trip} seatsPath={`/trips/${trip.id}/seats?${seatsQuery}`} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-slate-600">Fares are for one seat, one way.</p>
          <Link
            to="/#buses"
            className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
          >
            Compare Regular Aircon, Deluxe and First Class
            <ChevronRight size={16} className="shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function getHeading(tripCount: number | undefined, dayInWords: string): string {
  if (tripCount === undefined) {
    return `Trips on ${dayInWords}`;
  }

  if (tripCount === 0) {
    return `No trips on ${dayInWords}`;
  }

  const tripWord = tripCount === 1 ? "trip" : "trips";
  return `${tripCount} ${tripWord} on ${dayInWords}`;
}

function TripRowSkeleton() {
  return (
    <div className="flex items-center justify-between gap-6 border-t border-slate-200 px-4 py-4 first:border-t-0 sm:px-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-6 w-18" />
    </div>
  );
}
