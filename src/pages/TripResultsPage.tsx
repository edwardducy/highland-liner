import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { type TripSearchQuery, TripSearchQuerySchema } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { cardClassName } from "@/components/Checkout";
import { DateTabs } from "@/components/DateTabs";
import { PageMessage } from "@/components/PageMessage";
import { PageTitle } from "@/components/PageTitle";
import { TripRow } from "@/components/TripRow";
import { TripSearchFields } from "@/components/TripSearchFields";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStops } from "@/queries/stops";
import { useTripSearch } from "@/queries/trips";
import { formatPeso } from "@/utils/prices";
import { getPlaceName, getStopName } from "@/utils/stops";
import { addDaysToDate, formatDayInWords, formatMonthAndDay } from "@/utils/time";
import { getDepartureTime, getSearchPath } from "@/utils/trips";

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
  const [isEditing, setIsEditing] = useState(false);
  const [classFilter, setClassFilter] = useState<string | null>(null);

  const fromPlace = getPlaceName(getStopName(stops.data, search.from));
  const toPlace = getPlaceName(getStopName(stops.data, search.to));
  const seatsQuery = new URLSearchParams({ from: search.from, to: search.to });
  const nextDate = addDaysToDate(search.date, 1);

  const sortedTrips = trips.isSuccess
    ? [...trips.data].sort((first, second) =>
        getDepartureTime(first).localeCompare(getDepartureTime(second)),
      )
    : [];
  const classOptions = getClassOptions(sortedTrips);
  const activeFilter = classOptions.some((option) => option.name === classFilter)
    ? classFilter
    : null;
  const shownTrips =
    activeFilter === null
      ? sortedTrips
      : sortedTrips.filter((trip) => trip.bus_class_name === activeFilter);

  return (
    <div>
      <PageTitle title={`${fromPlace} to ${toPlace}`} />

      <div className="bg-brand-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-bold">
                {fromPlace} <span aria-hidden="true">→</span>
                <span className="sr-only">to</span> {toPlace}
              </h1>
              <p className="text-brand-100">{formatDayInWords(search.date)}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              aria-expanded={isEditing}
              aria-controls="edit-search"
              className="h-12 shrink-0 rounded-xl px-4 font-semibold ring-1 ring-white/60 transition-colors ring-inset hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {isEditing ? "Done" : "Edit"}
            </button>
          </div>

          {isEditing && (
            <div id="edit-search" className="mt-3 pb-2">
              {stops.isSuccess ? (
                <TripSearchFields stops={stops.data} search={search} today={today} />
              ) : (
                <Skeleton className="h-30 rounded-xl bg-white/10 md:h-14" />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl sm:px-4 sm:pt-4">
        <DateTabs search={search} today={today} />
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 pb-16">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {getHeading(trips.data?.length)}
            <span className="block font-sans text-base font-normal text-slate-600">
              Fares are for one seat, one way.
            </span>
          </h2>

          {classOptions.length > 1 && (
            <fieldset className="-mx-4 min-w-0 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
              <legend className="sr-only">Bus class</legend>
              <div className="flex gap-2">
                <FilterButton
                  label="All"
                  isSelected={activeFilter === null}
                  onSelect={() => setClassFilter(null)}
                />
                {classOptions.map((option) => (
                  <FilterButton
                    key={option.name}
                    label={`${option.name} · from ${formatPeso(option.lowestCentavos)}`}
                    isSelected={activeFilter === option.name}
                    onSelect={() => setClassFilter(option.name)}
                  />
                ))}
              </div>
            </fieldset>
          )}
        </div>

        {trips.isPending && (
          <div role="status" className={`overflow-hidden ${cardClassName}`}>
            <span className="sr-only">Loading trips</span>
            <TripRowSkeleton />
            <TripRowSkeleton />
            <TripRowSkeleton />
          </div>
        )}

        {trips.isError && (
          <div className={`flex flex-col items-start gap-3 p-6 ${cardClassName}`}>
            <p className="text-slate-700">{trips.error.message}</p>
            <Button variant="outline" size="lg" onClick={() => trips.refetch()}>
              Try again
            </Button>
          </div>
        )}

        {trips.isSuccess && sortedTrips.length === 0 && (
          <div className={`flex flex-col items-start gap-4 p-6 ${cardClassName}`}>
            <p className="text-slate-700">
              There are no buses from {fromPlace} to {toPlace} on this day.
            </p>
            <Link
              to={getSearchPath({ ...search, date: nextDate })}
              className={buttonVariants({
                size: "lg",
                className: "bg-brand-700 hover:bg-brand-800",
              })}
            >
              See {formatMonthAndDay(nextDate)}
            </Link>
          </div>
        )}

        {shownTrips.length > 0 && (
          <ul className={`overflow-hidden ${cardClassName}`}>
            {shownTrips.map((trip) => (
              <li key={trip.id} className="border-t border-slate-200 first:border-t-0">
                <TripRow trip={trip} seatsPath={`/trips/${trip.id}/seats?${seatsQuery}`} />
              </li>
            ))}
          </ul>
        )}

        <Link
          to="/#buses"
          className="mt-4 inline-flex min-h-12 items-center gap-1 font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          Compare bus classes
          <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

type ClassOption = {
  name: string;
  lowestCentavos: number;
};

function getClassOptions(trips: { bus_class_name: string; price_centavos: number }[]) {
  const options: ClassOption[] = [];

  for (const trip of trips) {
    const option = options.find((candidate) => candidate.name === trip.bus_class_name);

    if (option === undefined) {
      options.push({ name: trip.bus_class_name, lowestCentavos: trip.price_centavos });
    } else if (trip.price_centavos < option.lowestCentavos) {
      option.lowestCentavos = trip.price_centavos;
    }
  }

  return options.sort((first, second) => first.lowestCentavos - second.lowestCentavos);
}

type FilterButtonProps = {
  label: string;
  isSelected: boolean;
  onSelect: () => void;
};

function FilterButton({ label, isSelected, onSelect }: FilterButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={`h-12 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
        isSelected
          ? "bg-brand-700 text-white"
          : "bg-white text-slate-800 ring-1 ring-slate-300 ring-inset hover:bg-slate-50"
      }`}
    >
      {label}
    </button>
  );
}

function getHeading(tripCount: number | undefined): string {
  if (tripCount === undefined) {
    return "Trips";
  }

  if (tripCount === 0) {
    return "No trips";
  }

  return `${tripCount} ${tripCount === 1 ? "trip" : "trips"}`;
}

function TripRowSkeleton() {
  return (
    <div className="flex items-center justify-between gap-6 border-t border-slate-200 px-4 py-4 first:border-t-0 sm:px-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-6 w-18" />
    </div>
  );
}
