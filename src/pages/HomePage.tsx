import {
  ArrowRight,
  ArrowUpDown,
  BadgePercent,
  CalendarDays,
  Clock,
  Search,
  Ticket,
  Wallet,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { getPhilippineDate } from "#shared/time";
import { Field, inputClassName } from "@/components/Field";
import { PageTitle } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRoutes } from "@/queries/routes";
import { useStops } from "@/queries/stops";
import { formatPeso } from "@/utils/prices";
import { formatDateInWords, formatDuration, formatScheduleTime } from "@/utils/time";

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
      <section className="relative">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[calc(100%-6rem)] overflow-hidden bg-gradient-to-br from-brand-800 to-brand-950 lg:h-full"
        >
          <MountainRidges />
        </div>

        <div className="relative mx-auto grid max-w-5xl gap-6 px-4 pt-8 lg:grid-cols-[1fr_26rem] lg:items-center lg:gap-12 lg:py-20">
          <div className="text-white">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Where are you going?
            </h1>
            <p className="mt-2 max-w-md text-brand-100 lg:text-lg">
              Buses between Cubao, Tarlac Exit and Baguio. Pick your seat, pay with GCash or Maya,
              and board with your phone.
            </p>
          </div>

          <Card className="shadow-xl ring-slate-900/5">
            <CardContent>
              {stops.isPending && <p className="py-8 text-center text-slate-600">Loading stops…</p>}

              {stops.isError && (
                <div className="flex flex-col items-start gap-3 py-4">
                  <p className="text-slate-700">Couldn't load the stops. Check your connection.</p>
                  <Button variant="outline" onClick={() => stops.refetch()}>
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

                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={swapStops}
                      aria-label="Swap from and to"
                      className="mt-6 rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100"
                    >
                      <ArrowUpDown size={20} aria-hidden="true" />
                    </Button>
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
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 pt-10 pb-14">
        <HowItWorks />
        <RoutesAndFares today={today} />
        <DiscountNote />
      </div>
    </div>
  );
}

function MountainRidges() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-0 h-24 w-full sm:h-32"
    >
      <path
        d="M0 200 L0 120 L120 70 L220 110 L360 40 L500 100 L620 60 L760 120 L900 50 L1040 100 L1180 30 L1320 90 L1440 60 L1440 200 Z"
        className="fill-brand-700/40"
      />
      <path
        d="M0 200 L0 160 L160 110 L300 150 L460 100 L620 150 L800 95 L980 150 L1140 110 L1300 150 L1440 120 L1440 200 Z"
        className="fill-brand-600/30"
      />
    </svg>
  );
}

const STEPS = [
  { icon: Search, title: "Pick your seats", text: "See the bus layout and choose where you sit." },
  { icon: Wallet, title: "Pay with GCash or Maya", text: "Or a card. No booking fees." },
  { icon: Ticket, title: "Board with your phone", text: "Show your e-ticket. No printing." },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works">
      <h2 id="how-it-works" className="sr-only">
        How it works
      </h2>
      <ol className="grid grid-cols-3 gap-3 sm:gap-6">
        {STEPS.map((step) => (
          <li key={step.title} className="flex flex-col items-center gap-2 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <step.icon size={22} aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold leading-snug">{step.title}</span>
            <span className="hidden text-sm text-slate-600 sm:block">{step.text}</span>
          </li>
        ))}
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
      <h2 className="text-xl font-bold tracking-tight">Routes and fares</h2>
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
                className="flex h-full flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition hover:shadow-md hover:ring-brand-600 focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <span className="font-semibold">
                  {route.from.name} to {route.to.name}
                </span>
                <span className="flex flex-col gap-1.5 text-sm text-slate-600">
                  <span className="flex items-center gap-2">
                    <Clock size={16} className="text-brand-600" aria-hidden="true" />
                    {formatDuration(route.duration_minutes)}
                    {route.stops_along_the_way.length > 0 &&
                      ` · stops at ${route.stops_along_the_way.join(", ")}`}
                  </span>
                  <span className="flex items-center gap-2">
                    <CalendarDays size={16} className="text-brand-600" aria-hidden="true" />
                    Daily at {departureTimes}
                  </span>
                </span>
                <span className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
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
    <Card className="bg-brand-50 ring-brand-100">
      <CardContent className="flex gap-3">
        <BadgePercent size={24} className="shrink-0 text-brand-700" aria-hidden="true" />
        <div>
          <h2 className="font-bold">20% off for students, seniors and PWDs</h2>
          <p className="text-sm text-slate-700">
            Choose the fare type for each passenger when you book, then show your valid ID when
            boarding.
          </p>
        </div>
      </CardContent>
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
