import { ArrowLeftRight, ChevronDown } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";
import {
  type RouteSummary,
  type Stop,
  type TripSearchQuery,
  TripSearchQuerySchema,
} from "#shared/schemas";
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
  onSearchChange: (search: TripSearchQuery) => void;
};

export function SearchTicket({ stops, routes, today, search, onSearchChange }: SearchTicketProps) {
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

  function swapStops() {
    onSearchChange({ ...search, from: to, to: from });
  }

  return (
    <form
      id="search"
      onSubmit={handleSubmit}
      noValidate
      className="grid rounded-3xl bg-white ring-1 ring-slate-900/5 lg:grid-cols-[1fr_20rem]"
    >
      <div className="px-5 pt-5 pb-4 lg:px-7 lg:py-6">
        <div className="grid grid-cols-2 gap-4">
          <StopField
            id="from"
            label="From"
            stops={stops}
            value={from}
            error={errors.from}
            onChange={(value) => onSearchChange({ ...search, from: value })}
            align="left"
          />
          <StopField
            id="to"
            label="To"
            stops={stops}
            value={to}
            error={errors.to}
            onChange={(value) => onSearchChange({ ...search, to: value })}
            align="right"
          />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <span className="size-3 rounded-full border-[3px] border-brand-600 bg-white" />
          <span className="flex-1 border-t-2 border-dashed border-brand-200" />
          <button
            type="button"
            onClick={swapStops}
            aria-label="Swap from and to"
            className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100 hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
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

      <div className="relative mx-5 border-t-2 border-dashed border-slate-200 lg:hidden">
        <span className="absolute -top-3.5 -left-8 size-6 rounded-full bg-cream" />
        <span className="absolute -top-3.5 -right-8 size-6 rounded-full bg-cream" />
      </div>

      <div className="flex flex-col justify-center gap-4 px-5 pt-4 pb-5 lg:border-l-2 lg:border-dashed lg:border-slate-200 lg:px-7 lg:py-6">
        <DateField
          value={date}
          min={today}
          error={errors.date}
          onChange={(value) => onSearchChange({ ...search, date: value })}
        />
        <Button type="submit" size="lg" className="w-full bg-brand-800 hover:bg-brand-900">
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
  const selectAlignClassName = align === "right" ? "[text-align-last:right]" : "";
  const valueColor = value === "" ? "text-slate-400" : "text-slate-900";

  return (
    <div className={`flex min-w-0 flex-col ${alignClassName}`}>
      <label htmlFor={id} className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={error !== undefined ? `${id}-error` : undefined}
        className={`w-full cursor-pointer appearance-none truncate rounded-lg bg-transparent font-display text-[1.6rem] leading-tight font-bold outline-none focus-visible:ring-3 focus-visible:ring-brand-600/25 sm:text-3xl lg:text-4xl ${selectAlignClassName} ${valueColor}`}
      >
        <option value="">Choose</option>
        {stops.map((option) => (
          <option key={option.slug} value={option.slug}>
            {getPlaceName(option.name)}
          </option>
        ))}
      </select>
      <span className="flex items-center gap-1 text-sm text-slate-500">
        {stop?.province ?? "Choose a stop"}
        <ChevronDown size={14} aria-hidden="true" />
      </span>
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
      <label
        htmlFor="date"
        className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
      >
        Date
      </label>
      <div className="relative rounded-lg focus-within:ring-3 focus-within:ring-brand-600/25">
        <p
          aria-hidden="true"
          className="flex items-center gap-1 font-display text-xl font-bold text-slate-900"
        >
          {value === "" ? "Choose a date" : formatCalendarDate(value)}
          <ChevronDown size={16} className="text-slate-500" />
        </p>
        <input
          id="date"
          type="date"
          value={value}
          min={min}
          onChange={(event) => onChange(event.target.value)}
          onClick={(event) => event.currentTarget.showPicker()}
          aria-invalid={error !== undefined}
          aria-describedby={error !== undefined ? "date-error" : undefined}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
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
