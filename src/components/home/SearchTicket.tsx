import { ArrowLeftRight, CalendarDays, ChevronDown } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";
import {
  type RouteSummary,
  type Stop,
  type TripSearchQuery,
  TripSearchQuerySchema,
} from "#shared/schemas";
import { DatePicker } from "@/components/DatePicker";
import { StopPicker } from "@/components/StopPicker";
import { Button } from "@/components/ui/button";
import { getPlaceName } from "@/utils/stops";
import { formatCalendarDate } from "@/utils/time";
import { getSearchPath } from "@/utils/trips";

type SearchErrors = {
  from?: string;
  to?: string;
  date?: string;
};

type SearchTicketProps = {
  stops: Stop[];
  routes: RouteSummary[];
  today: string;
  search: TripSearchQuery;
  isHighlighted?: boolean;
  onSearchChange: (search: TripSearchQuery) => void;
};

export function SearchTicket({
  stops,
  routes,
  today,
  search,
  isHighlighted = false,
  onSearchChange,
}: SearchTicketProps) {
  const navigate = useNavigate();
  const [hasTriedSearch, setHasTriedSearch] = useState(false);
  const { from, to, date } = search;
  const errors = hasTriedSearch ? validateSearch(search, today) : {};

  const route = routes.find(
    (candidate) => candidate.from.slug === from && candidate.to.slug === to,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (Object.keys(validateSearch(search, today)).length > 0) {
      setHasTriedSearch(true);
      return;
    }

    navigate(getSearchPath(search));
  }

  function chooseFrom(nextFrom: string) {
    const nextTo = nextFrom !== "" && nextFrom === to ? from : to;
    onSearchChange({ ...search, from: nextFrom, to: nextTo });
  }

  function chooseTo(nextTo: string) {
    const nextFrom = nextTo !== "" && nextTo === from ? to : from;
    onSearchChange({ ...search, from: nextFrom, to: nextTo });
  }

  function swapStops() {
    onSearchChange({ ...search, from: to, to: from });
  }

  return (
    <form
      id="search"
      onSubmit={handleSubmit}
      noValidate
      className={`grid transition-[filter] duration-500 lg:grid-cols-[1fr_20rem] ${
        isHighlighted
          ? "drop-shadow-[0_0_0_2px_rgb(34_104_68/0.45)] drop-shadow-[0_12px_24px_rgb(10_31_22/0.12)]"
          : "drop-shadow-[0_1px_2px_rgb(10_31_22/0.06)] drop-shadow-[0_12px_24px_rgb(10_31_22/0.08)]"
      }`}
    >
      <div className="ticket-stub-top rounded-t-3xl bg-white px-5 pt-5 pb-4 lg:rounded-l-3xl lg:rounded-tr-none lg:px-7 lg:py-6">
        <div className="grid grid-cols-2 gap-3">
          <StopField
            id="from"
            label="From"
            stops={stops}
            value={from}
            error={errors.from}
            onChange={chooseFrom}
            align="left"
          />
          <StopField
            id="to"
            label="To"
            stops={stops}
            value={to}
            error={errors.to}
            onChange={chooseTo}
            align="right"
          />
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <span className="size-3 rounded-full border-[3px] border-brand-600 bg-white" />
          <span className="flex-1 border-t-2 border-dashed border-brand-200" />
          <button
            type="button"
            onClick={swapStops}
            aria-label="Swap from and to"
            className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition-all hover:bg-brand-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <ArrowLeftRight size={18} aria-hidden="true" />
          </button>
          <span className="flex-1 border-t-2 border-dashed border-brand-200" />
          <span className="size-3 rounded-full bg-brand-600" />
        </div>
        <p className="mt-2 min-h-5 text-center text-sm text-slate-600">
          {route !== undefined && `via ${route.via}`}
        </p>
      </div>

      <div className="ticket-stub-bottom relative flex flex-col justify-center gap-3.5 rounded-b-3xl bg-white px-5 pt-4 pb-5 before:pointer-events-none before:absolute before:inset-x-5 before:top-0 before:border-t-2 before:border-dashed before:border-slate-200 lg:rounded-r-3xl lg:rounded-bl-none lg:px-7 lg:py-6 lg:before:inset-x-auto lg:before:inset-y-5 lg:before:left-0 lg:before:border-t-0 lg:before:border-l-2">
        <DateField
          value={date}
          min={today}
          error={errors.date}
          onChange={(value) => onSearchChange({ ...search, date: value })}
        />
        <Button type="submit" size="lg" className="w-full bg-brand-700 hover:bg-brand-800">
          Search trips
        </Button>
      </div>
    </form>
  );
}

type StopFieldProps = {
  id: string;
  label: string;
  stops: Stop[];
  value: string;
  error?: string;
  onChange: (value: string) => void;
  align: "left" | "right";
};

function StopField({ id, label, stops, value, error, onChange, align }: StopFieldProps) {
  const stop = stops.find((candidate) => candidate.slug === value);
  const alignClassName = align === "right" ? "items-end text-right" : "items-start text-left";
  const valueColor = value === "" ? "text-slate-400" : "text-slate-900";
  const displayName = stop !== undefined ? getPlaceName(stop.name) : "Choose";

  return (
    <div className={`flex min-w-0 flex-col ${alignClassName}`}>
      <StopPicker
        id={id}
        ariaLabel={label}
        stops={stops}
        value={value}
        onChange={onChange}
        align={align === "right" ? "end" : "start"}
        ariaInvalid={error !== undefined}
        ariaDescribedBy={error !== undefined ? `${id}-error` : undefined}
        triggerClassName={`-mx-2 flex w-[calc(100%+1rem)] flex-col rounded-2xl px-2 py-1.5 transition-all hover:bg-slate-50 active:bg-slate-100/80 focus-visible:ring-3 focus-visible:ring-brand-600/25 data-popup-open:bg-slate-50 data-popup-open:ring-2 data-popup-open:ring-brand-600/25 ${alignClassName}`}
      >
        <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          {label}
        </span>
        <span
          className={`w-full truncate font-display text-[1.6rem] leading-tight font-bold sm:text-3xl lg:text-4xl ${valueColor}`}
        >
          {displayName}
        </span>
        <span className="flex max-w-full items-center gap-1 text-sm text-slate-500">
          <span className="truncate">{stop?.province ?? "Choose a stop"}</span>
          <ChevronDown size={14} className="shrink-0" aria-hidden="true" />
        </span>
      </StopPicker>
      {error !== undefined && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

type DateFieldProps = {
  value: string;
  min: string;
  error?: string;
  onChange: (value: string) => void;
};

function DateField({ value, min, error, onChange }: DateFieldProps) {
  return (
    <div className="flex flex-col">
      <DatePicker
        id="date"
        ariaLabel="Date"
        value={value}
        min={min}
        onChange={onChange}
        align="start"
        ariaInvalid={error !== undefined}
        ariaDescribedBy={error !== undefined ? "date-error" : undefined}
        triggerClassName="-mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-2xl px-2 py-1.5 text-left transition-all hover:bg-slate-50 active:bg-slate-100/80 focus-visible:ring-3 focus-visible:ring-brand-600/25 data-popup-open:bg-slate-50 data-popup-open:ring-2 data-popup-open:ring-brand-600/25"
      >
        <span className="min-w-0">
          <span className="block text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Date
          </span>
          <span className="mt-0.5 block truncate font-display text-xl leading-tight font-bold text-slate-900">
            {value === "" ? "Choose a date" : formatCalendarDate(value)}
          </span>
        </span>
        <span aria-hidden="true" className="flex shrink-0 items-center gap-1 pr-1 text-slate-400">
          <CalendarDays size={20} className="text-brand-700" />
          <ChevronDown size={15} />
        </span>
      </DatePicker>
      {error !== undefined && (
        <p id="date-error" className="mt-1 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function validateSearch(search: TripSearchQuery, today: string): SearchErrors {
  const errors: SearchErrors = {};
  const result = TripSearchQuerySchema.safeParse(search);

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0];

      if (field === "from" && errors.from === undefined) {
        errors.from = "Choose where you're leaving from";
      } else if (field === "to" && errors.to === undefined) {
        errors.to = search.to === "" ? "Choose where you're going" : "Choose a different stop";
      } else if (field === "date" && errors.date === undefined) {
        errors.date = "Choose a date";
      }
    }
  }

  if (errors.date === undefined && search.date < today) {
    errors.date = "Choose today or a later date";
  }

  return errors;
}
