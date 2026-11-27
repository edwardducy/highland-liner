import { ArrowRight, ArrowUpDown, BadgePercent, Search, Ticket, Wallet } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { getPhilippineDate } from "#shared/time";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Field, inputClassName } from "../components/Field";
import { PageTitle } from "../components/PageTitle";
import { useRoutes } from "../queries/routes";
import { useStops } from "../queries/stops";
import { formatPeso } from "../utils/prices";
import { formatDateInWords, formatDuration, formatScheduleTime } from "../utils/time";

type SearchErrors = {
  from?: string;
  to?: string;
  date?: string;
};

export function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stops = useStops();
  const today = getPhilippineDate(Date.now());

  const requestedDate = searchParams.get("date");
  const initialDate = requestedDate !== null && requestedDate >= today ? requestedDate : today;

  const [from, setFrom] = useState(searchParams.get("from") ?? "");
  const [to, setTo] = useState(searchParams.get("to") ?? "");
  const [date, setDate] = useState(initialDate);
  const [errors, setErrors] = useState<SearchErrors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newErrors = validateSearch(from, to, date, today);
    setErrors(newErrors);

    const hasErrors = Object.keys(newErrors).length > 0;

    if (hasErrors) {
      return;
    }

    const query = new URLSearchParams({ from, to, date });
    navigate(`/trips?${query}`);
  }

  function swapStops() {
    setFrom(to);
    setTo(from);
  }

  const dateDescription = errors.date === undefined ? "date-hint" : "date-hint date-error";

  return (
    <div>
      <PageTitle title="Book provincial bus tickets" />
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 pt-8 pb-20 text-white">
        <div className="mx-auto max-w-2xl px-4">
          <h1 className="text-3xl font-bold">Where are you going?</h1>
          <p className="mt-1 text-brand-100">Book provincial bus seats in minutes.</p>
        </div>
      </section>

      <div className="mx-auto -mt-14 flex max-w-2xl flex-col gap-6 px-4 pb-10">
        <Card>
          {stops.isPending && <p className="py-8 text-center text-slate-600">Loading stops…</p>}

          {stops.isError && (
            <div className="flex flex-col items-start gap-3 py-4">
              <p className="text-slate-700">Couldn't load the stops. Check your connection.</p>
              <Button variant="secondary" onClick={() => stops.refetch()}>
                Try again
              </Button>
            </div>
          )}

          {stops.isSuccess && (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <div className="flex flex-1 flex-col gap-3">
                  <Field id="from" label="From" error={errors.from}>
                    <select
                      id="from"
                      value={from}
                      onChange={(event) => setFrom(event.target.value)}
                      aria-invalid={errors.from !== undefined}
                      aria-describedby={errors.from !== undefined ? "from-error" : undefined}
                      className={inputClassName}
                    >
                      <option value="">Choose a stop</option>
                      {stops.data.map((stop) => (
                        <option key={stop.slug} value={stop.slug}>
                          {stop.name}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field id="to" label="To" error={errors.to}>
                    <select
                      id="to"
                      value={to}
                      onChange={(event) => setTo(event.target.value)}
                      aria-invalid={errors.to !== undefined}
                      aria-describedby={errors.to !== undefined ? "to-error" : undefined}
                      className={inputClassName}
                    >
                      <option value="">Choose a stop</option>
                      {stops.data.map((stop) => (
                        <option key={stop.slug} value={stop.slug}>
                          {stop.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <button
                  type="button"
                  onClick={swapStops}
                  aria-label="Swap from and to"
                  className="mt-6 rounded-full bg-brand-50 p-3 text-brand-700 hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  <ArrowUpDown size={20} aria-hidden="true" />
                </button>
              </div>

              <Field id="date" label="Date" error={errors.date}>
                <input
                  id="date"
                  type="date"
                  value={date}
                  min={today}
                  onChange={(event) => setDate(event.target.value)}
                  aria-invalid={errors.date !== undefined}
                  aria-describedby={dateDescription}
                  className={inputClassName}
                />
                <p id="date-hint" className="text-sm text-slate-600">
                  {date === "" ? "No date chosen" : formatDateInWords(date)}
                </p>
              </Field>

              <Button type="submit" className="mt-1">
                Search trips
              </Button>
            </form>
          )}
        </Card>

        <HowItWorks />

        <RoutesAndFares today={today} />

        <DiscountNote />
      </div>
    </div>
  );
}

function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works">
      <h2 id="how-it-works" className="sr-only">
        How it works
      </h2>
      <ol className="grid grid-cols-3 gap-2 text-center text-sm">
        <li className="flex flex-col items-center gap-1">
          <Search size={24} className="text-brand-700" aria-hidden="true" />
          Pick your seats
        </li>
        <li className="flex flex-col items-center gap-1">
          <Wallet size={24} className="text-brand-700" aria-hidden="true" />
          Pay with GCash or Maya
        </li>
        <li className="flex flex-col items-center gap-1">
          <Ticket size={24} className="text-brand-700" aria-hidden="true" />
          Board with your e-ticket
        </li>
      </ol>
    </section>
  );
}

function RoutesAndFares({ today }: { today: string }) {
  const routes = useRoutes();

  if (!routes.isSuccess || routes.data.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Routes and fares</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {routes.data.map((route) => {
          const searchQuery = new URLSearchParams({
            from: route.from.slug,
            to: route.to.slug,
            date: today,
          });
          const departureTimes = route.departure_times.map(formatScheduleTime).join(", ");

          return (
            <li key={route.id}>
              <Link
                to={`/trips?${searchQuery}`}
                className="flex h-full flex-col gap-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-brand-600 focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <span className="font-semibold">
                  {route.from.name} to {route.to.name}
                </span>
                <span className="text-sm text-slate-600">
                  {formatDuration(route.duration_minutes)}
                  {route.stops_along_the_way.length > 0 &&
                    ` · stops at ${route.stops_along_the_way.join(", ")}`}
                </span>
                <span className="text-sm text-slate-600">Daily at {departureTimes}</span>
                <span className="mt-1 flex items-center justify-between gap-2">
                  <span>
                    <span className="text-sm text-slate-600">from </span>
                    <span className="text-lg font-bold text-brand-700">
                      {formatPeso(route.lowest_price_centavos)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-brand-700">
                    See today's trips
                    <ArrowRight size={18} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DiscountNote() {
  return (
    <Card className="flex gap-3">
      <BadgePercent size={24} className="shrink-0 text-brand-700" aria-hidden="true" />
      <div>
        <h2 className="font-bold">20% off for students, seniors and PWDs</h2>
        <p className="text-sm text-slate-700">
          Choose the fare type for each passenger when you book, then show your valid ID when
          boarding.
        </p>
      </div>
    </Card>
  );
}

function validateSearch(from: string, to: string, date: string, today: string): SearchErrors {
  const errors: SearchErrors = {};

  if (from === "") {
    errors.from = "Choose where you're leaving from";
  }

  if (to === "") {
    errors.to = "Choose where you're going";
  }

  if (from !== "" && from === to) {
    errors.to = "Choose a different stop from where you're leaving";
  }

  if (date === "") {
    errors.date = "Choose a date";
  }

  if (date !== "" && date < today) {
    errors.date = "Choose today or a later date";
  }

  return errors;
}
