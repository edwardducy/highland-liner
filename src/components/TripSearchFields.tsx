import { ArrowLeftRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router";
import type { Stop, TripSearchQuery } from "#shared/schemas";
import { getPlaceName } from "@/utils/stops";
import { addDaysToDate, formatCalendarDate } from "@/utils/time";

type TripSearchFieldsProps = {
  stops: Stop[];
  search: TripSearchQuery;
  today: string;
};

export function TripSearchFields({ stops, search, today }: TripSearchFieldsProps) {
  const navigate = useNavigate();
  const previousDate = addDaysToDate(search.date, -1);
  const nextDate = addDaysToDate(search.date, 1);
  const canGoBack = previousDate >= today;

  function showTrips(nextSearch: TripSearchQuery) {
    navigate(getSearchPath(nextSearch));
  }

  function chooseFrom(from: string) {
    const to = from === search.to ? search.from : search.to;
    showTrips({ ...search, from, to });
  }

  function chooseTo(to: string) {
    const from = to === search.from ? search.to : search.from;
    showTrips({ ...search, from, to });
  }

  function chooseDate(date: string) {
    if (date !== "" && date >= today) {
      showTrips({ ...search, date });
    }
  }

  return (
    <div className="grid gap-2 md:grid-cols-[1fr_19rem]">
      <div className="relative flex flex-col rounded-xl bg-white md:flex-row">
        <StopSelect
          id="from"
          label="From"
          stops={stops}
          value={search.from}
          onChange={chooseFrom}
          className="md:pr-8"
        />
        <span className="mx-4 border-t border-slate-200 md:mx-0 md:border-t-0 md:border-l" />
        <StopSelect
          id="to"
          label="To"
          stops={stops}
          value={search.to}
          onChange={chooseTo}
          className="md:pl-8"
        />
        <button
          type="button"
          onClick={() => showTrips({ ...search, from: search.to, to: search.from })}
          aria-label="Swap from and to"
          className="absolute top-1/2 right-4 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-700 ring-1 ring-slate-300 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:right-auto md:left-1/2 md:-translate-x-1/2"
        >
          <ArrowLeftRight size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="flex h-14 items-center rounded-xl bg-white pl-4">
        <div className="relative flex flex-1 items-center gap-3 rounded-lg focus-within:ring-3 focus-within:ring-brand-600/25">
          <CalendarDays size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
          <div aria-hidden="true">
            <p className="text-xs text-slate-500">Date</p>
            <p className="font-medium text-slate-900">{formatCalendarDate(search.date)}</p>
          </div>
          <input
            type="date"
            aria-label="Date"
            value={search.date}
            min={today}
            onChange={(event) => chooseDate(event.target.value)}
            onClick={(event) => event.currentTarget.showPicker()}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </div>

        {canGoBack ? (
          <Link
            to={getSearchPath({ ...search, date: previousDate })}
            aria-label="Previous day"
            className={DAY_BUTTON_CLASS_NAME}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </Link>
        ) : (
          <span aria-hidden="true" className={`${DAY_BUTTON_CLASS_NAME} text-slate-300`}>
            <ChevronLeft size={20} />
          </span>
        )}
        <Link
          to={getSearchPath({ ...search, date: nextDate })}
          aria-label="Next day"
          className={`mr-1.5 ${DAY_BUTTON_CLASS_NAME}`}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

const DAY_BUTTON_CLASS_NAME =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export function getSearchPath(search: TripSearchQuery): string {
  return `/trips?${new URLSearchParams(search)}`;
}

type StopSelectProps = {
  id: string;
  label: string;
  stops: Stop[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

function StopSelect({ id, label, stops, value, onChange, className = "" }: StopSelectProps) {
  return (
    <div
      className={`flex h-14 min-w-0 flex-col justify-center rounded-xl px-4 focus-within:ring-3 focus-within:ring-brand-600/25 md:flex-1 ${className}`}
    >
      <label htmlFor={id} className="text-xs text-slate-500">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full cursor-pointer appearance-none truncate bg-transparent pr-12 font-medium text-slate-900 outline-none md:pr-0"
      >
        {stops.map((stop) => (
          <option key={stop.slug} value={stop.slug}>
            {getPlaceName(stop.name)}
          </option>
        ))}
      </select>
    </div>
  );
}
