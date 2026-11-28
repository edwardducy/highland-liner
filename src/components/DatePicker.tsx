import { Popover } from "@base-ui/react/popover";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const MONTH_AND_YEAR = new Intl.DateTimeFormat("en-PH", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

type DatePickerProps = {
  id: string;
  ariaLabel: string;
  value: string;
  min: string;
  onChange: (date: string) => void;
  align?: "start" | "center" | "end";
  triggerClassName?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  children: ReactNode;
};

type YearMonth = {
  year: number;
  month: number; // 0-indexed (0 = Jan)
};

export function DatePicker({
  id,
  ariaLabel,
  value,
  min,
  onChange,
  align = "start",
  triggerClassName = "",
  ariaInvalid = false,
  ariaDescribedBy,
  children,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<YearMonth>(() => parseYearMonth(value || min));

  const minMonth = parseYearMonth(min);
  const canGoPreviousMonth =
    view.year > minMonth.year || (view.year === minMonth.year && view.month > minMonth.month);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setView(parseYearMonth(value || min));
    }
    setIsOpen(nextOpen);
  }

  function selectDate(date: string) {
    onChange(date);
    setIsOpen(false);
  }

  function shiftMonth(delta: number) {
    const shifted = new Date(Date.UTC(view.year, view.month + delta, 1));
    setView({ year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() });
  }

  const firstWeekday = new Date(Date.UTC(view.year, view.month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
  const monthLabel = MONTH_AND_YEAR.format(new Date(Date.UTC(view.year, view.month, 1)));

  const leadingBlanks = Array.from({ length: firstWeekday }, (_, index) => index);
  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    return { day, iso: formatIsoDate(view.year, view.month, day) };
  });

  return (
    <Popover.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className={`cursor-pointer outline-none ${triggerClassName}`}
      >
        {children}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align={align} collisionPadding={16} className="z-50">
          <Popover.Popup className="w-[18.5rem] origin-(--transform-origin) rounded-2xl bg-white p-4 text-slate-900 shadow-xl shadow-brand-950/12 ring-1 ring-slate-900/8 transition-[transform,opacity] duration-150 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <button
                type="button"
                disabled={!canGoPreviousMonth}
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="flex size-8 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <p className="font-display text-sm font-bold tracking-tight text-slate-900">
                {monthLabel}
              </p>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="flex size-8 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center">
              {WEEKDAYS.map((weekday) => (
                <span key={weekday} className="pb-1.5 text-[11px] font-semibold text-slate-400">
                  {weekday}
                </span>
              ))}

              {leadingBlanks.map((blank) => (
                <span key={`blank-${blank}`} aria-hidden="true" />
              ))}

              {days.map(({ day, iso }) => {
                const isDisabled = iso < min;
                const isSelected = iso === value;
                const isToday = iso === min;

                let dayClassName = "text-slate-800 hover:bg-slate-100";

                if (isSelected) {
                  dayClassName = "bg-brand-700 font-semibold text-white";
                } else if (isDisabled) {
                  dayClassName = "cursor-not-allowed text-slate-300";
                } else if (isToday) {
                  dayClassName =
                    "font-semibold text-brand-700 ring-1 ring-brand-600/35 ring-inset hover:bg-slate-100";
                }

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isDisabled}
                    aria-pressed={isSelected}
                    onClick={() => selectDate(iso)}
                    className={`mx-auto flex size-9 items-center justify-center rounded-full text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600 ${dayClassName}`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function parseYearMonth(date: string): YearMonth {
  const [yearPart, monthPart] = date.split("-");
  return {
    year: Number(yearPart),
    month: Number(monthPart) - 1,
  };
}

function formatIsoDate(year: number, month: number, day: number): string {
  const monthText = String(month + 1).padStart(2, "0");
  const dayText = String(day).padStart(2, "0");
  return `${year}-${monthText}-${dayText}`;
}
