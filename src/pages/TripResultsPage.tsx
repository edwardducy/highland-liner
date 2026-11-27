import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { type TripSearchQuery, TripSearchQuerySchema } from "#shared/schemas";
import { getPhilippineDate } from "#shared/time";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { PageTitle } from "../components/PageTitle";
import { TripCard } from "../components/TripCard";
import { useStops } from "../queries/stops";
import { useTripSearch } from "../queries/trips";
import { addDaysToDate, formatDateInWords } from "../utils/dates";

export function TripResultsPage() {
  const [searchParams] = useSearchParams();

  const parsed = TripSearchQuerySchema.safeParse({
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
    date: searchParams.get("date") ?? "",
  });

  if (!parsed.success) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-8">
        <h1 className="text-2xl font-bold">This search link isn't complete</h1>
        <p className="text-slate-700">Choose where you're going and when, then search again.</p>
        <Link to="/" className="font-semibold text-brand-700 underline">
          Start a new search
        </Link>
      </div>
    );
  }

  return <TripResults search={parsed.data} />;
}

function TripResults({ search }: { search: TripSearchQuery }) {
  const stops = useStops();
  const trips = useTripSearch(search);
  const today = getPhilippineDate(Date.now());

  const previousDate = addDaysToDate(search.date, -1);
  const nextDate = addDaysToDate(search.date, 1);
  const canGoBack = previousDate >= today;

  function getStopName(slug: string): string {
    const stop = stops.data?.find((candidate) => candidate.slug === slug);
    return stop?.name ?? slug;
  }

  function getSearchLink(date: string): string {
    return `/trips?${new URLSearchParams({ ...search, date })}`;
  }

  const fromName = getStopName(search.from);
  const toName = getStopName(search.to);
  const seatsQuery = new URLSearchParams({ from: search.from, to: search.to });

  return (
    <div>
      <PageTitle title={`${fromName} to ${toName}`} />
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 pt-6 pb-6 text-white">
        <div className="mx-auto flex max-w-2xl items-start justify-between gap-3 px-4">
          <div>
            <h1 className="text-xl font-bold">
              {fromName} to {toName}
            </h1>
            <p className="text-brand-100">{formatDateInWords(search.date)}</p>
          </div>
          <Link
            to={`/?${new URLSearchParams(search)}`}
            className="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/25"
          >
            Change
          </Link>
        </div>
      </section>

      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4">
        <nav aria-label="Other dates" className="flex items-center justify-between">
          {canGoBack ? (
            <Link
              to={getSearchLink(previousDate)}
              className="flex items-center gap-1 rounded-xl px-2 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              <ChevronLeft size={18} aria-hidden="true" />
              Previous day
            </Link>
          ) : (
            <span />
          )}
          <Link
            to={getSearchLink(nextDate)}
            className="flex items-center gap-1 rounded-xl px-2 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            Next day
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </nav>

        {trips.isPending && <p className="py-8 text-center text-slate-600">Looking for trips…</p>}

        {trips.isError && (
          <Card className="flex flex-col items-start gap-3">
            <p className="text-slate-700">{trips.error.message}</p>
            <Button variant="secondary" onClick={() => trips.refetch()}>
              Try again
            </Button>
          </Card>
        )}

        {trips.isSuccess && trips.data.length === 0 && (
          <Card className="flex flex-col items-start gap-3">
            <p className="font-semibold">No trips on this day.</p>
            <p className="text-sm text-slate-700">Try the next day, or search another route.</p>
            <Link to={getSearchLink(nextDate)} className="font-semibold text-brand-700 underline">
              See {formatDateInWords(nextDate)}
            </Link>
          </Card>
        )}

        {trips.isSuccess && trips.data.length > 0 && (
          <>
            <p className="text-sm text-slate-600">
              {trips.data.length} {trips.data.length === 1 ? "trip" : "trips"}
            </p>
            <ul className="flex flex-col gap-3">
              {trips.data.map((trip) => (
                <li key={trip.id}>
                  <TripCard
                    trip={trip}
                    fromName={fromName}
                    toName={toName}
                    searchDate={search.date}
                    seatsLink={`/trips/${trip.id}/seats?${seatsQuery}`}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
