import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import type { TripSearchQuery } from "#shared/schemas";
import { addDaysToDate, formatTabDate } from "@/utils/time";
import { getSearchPath } from "@/utils/trips";

const MOBILE_TAB_COUNT = 3;
const DESKTOP_TAB_COUNT = 5;

type DateTabsProps = {
  search: TripSearchQuery;
  today: string;
};

export function DateTabs({ search, today }: DateTabsProps) {
  const previousDate = addDaysToDate(search.date, -1);
  const nextDate = addDaysToDate(search.date, 1);
  const firstDate = previousDate >= today ? previousDate : today;
  const dates = Array.from({ length: DESKTOP_TAB_COUNT }, (_, index) =>
    addDaysToDate(firstDate, index),
  );

  return (
    <nav aria-label="Travel date" className="flex items-stretch border-b border-slate-200 bg-white">
      {previousDate >= today ? (
        <Link
          to={getSearchPath({ ...search, date: previousDate })}
          aria-label="Previous day"
          className={arrowClassName}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </Link>
      ) : (
        <span aria-hidden="true" className={`${arrowClassName} text-slate-300`}>
          <ChevronLeft size={22} />
        </span>
      )}

      <ul className="flex flex-1">
        {dates.map((date, index) => (
          <DateTab
            key={date}
            search={search}
            date={date}
            today={today}
            className={index < MOBILE_TAB_COUNT ? "flex" : "hidden sm:flex"}
          />
        ))}
      </ul>

      <Link
        to={getSearchPath({ ...search, date: nextDate })}
        aria-label="Next day"
        className={arrowClassName}
      >
        <ChevronRight size={22} aria-hidden="true" />
      </Link>
    </nav>
  );
}

const arrowClassName =
  "flex w-12 shrink-0 items-center justify-center text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600";

type DateTabProps = {
  search: TripSearchQuery;
  date: string;
  today: string;
  className?: string;
};

function DateTab({ search, date, today, className = "flex" }: DateTabProps) {
  const isSelected = date === search.date;
  const { weekday, monthAndDay } = formatTabDate(date);

  return (
    <li className={`flex-1 ${className}`}>
      <Link
        to={getSearchPath({ ...search, date })}
        aria-current={isSelected ? "date" : undefined}
        className={`flex min-h-14 w-full flex-col items-center justify-center border-b-[3px] text-center transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 ${
          isSelected
            ? "border-brand-700 text-slate-900"
            : "border-transparent text-slate-700 hover:bg-slate-50"
        }`}
      >
        <span className={`text-sm ${isSelected ? "font-semibold" : ""}`}>
          {date === today ? "Today" : weekday}
        </span>
        <span className={isSelected ? "font-bold" : "font-medium"}>{monthAndDay}</span>
      </Link>
    </li>
  );
}
