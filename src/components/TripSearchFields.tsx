import { ArrowLeftRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router";
import type { Stop, TripSearchQuery } from "#shared/schemas";
import { DatePicker } from "@/components/DatePicker";
import { StopPicker } from "@/components/StopPicker";
import { getPlaceName } from "@/utils/stops";
import { addDaysToDate, formatCalendarDate } from "@/utils/time";
import { getSearchPath } from "@/utils/trips";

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
        <span className="border-t border-slate-200 md:border-t-0 md:border-l" />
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

      <div className="flex h-14 items-center rounded-xl bg-white pl-2">
        <DatePicker
          id="date"
          ariaLabel="Date"
          value={search.date}
          min={today}
          onChange={chooseDate}
          align="start"
          triggerClassName="flex h-full flex-1 items-center gap-3 rounded-xl px-2 text-left transition-colors hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-brand-600/25 data-popup-open:bg-slate-50"
        >
          <CalendarDays size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
          <span>
            <span className="block text-xs text-slate-500">Date</span>
            <span className="block font-medium text-slate-900">
              {formatCalendarDate(search.date)}
            </span>
          </span>
        </DatePicker>

        {canGoBack ? (
          <Link
            to={getSearchPath({ ...search, date: previousDate })}
            aria-label="Previous day"
            className={dayButtonClassName}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </Link>
        ) : (
          <span aria-hidden="true" className={`${dayButtonClassName} text-slate-300`}>
            <ChevronLeft size={20} />
          </span>
        )}
        <Link
          to={getSearchPath({ ...search, date: nextDate })}
          aria-label="Next day"
          className={`mr-1.5 ${dayButtonClassName}`}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

const dayButtonClassName =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

type StopSelectProps = {
  id: string;
  label: string;
  stops: Stop[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

function StopSelect({ id, label, stops, value, onChange, className = "" }: StopSelectProps) {
  const stop = stops.find((candidate) => candidate.slug === value);

  return (
    <StopPicker
      id={id}
      ariaLabel={label}
      stops={stops}
      value={value}
      onChange={onChange}
      triggerClassName={`flex h-14 min-w-0 flex-col justify-center rounded-xl px-4 text-left transition-colors hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-brand-600/25 data-popup-open:bg-slate-50 md:flex-1 ${className}`}
    >
      <span className="text-xs text-slate-500">{label}</span>
      <span className="w-full truncate pr-12 font-medium text-slate-900 md:pr-0">
        {stop !== undefined ? getPlaceName(stop.name) : value}
      </span>
    </StopPicker>
  );
}
