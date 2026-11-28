import { Select } from "@base-ui/react/select";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import type { Stop } from "#shared/schemas";
import { getPlaceName } from "@/utils/stops";

type StopPickerProps = {
  id: string;
  ariaLabel: string;
  stops: Stop[];
  value: string;
  onChange: (value: string) => void;
  align?: "start" | "end";
  triggerClassName?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  children: ReactNode;
};

export function StopPicker({
  id,
  ariaLabel,
  stops,
  value,
  onChange,
  align = "start",
  triggerClassName = "",
  ariaInvalid = false,
  ariaDescribedBy,
  children,
}: StopPickerProps) {
  return (
    <Select.Root
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) {
          onChange(nextValue);
        }
      }}
    >
      <Select.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className={`cursor-pointer outline-none ${triggerClassName}`}
      >
        {children}
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner
          sideOffset={8}
          align={align}
          alignItemWithTrigger={false}
          collisionPadding={16}
          className="z-50"
        >
          <Select.Popup className="w-60 origin-(--transform-origin) overflow-hidden rounded-2xl bg-white p-1.5 text-slate-900 shadow-xl shadow-brand-950/12 ring-1 ring-slate-900/8 transition-[transform,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <Select.List className="flex max-h-[min(24rem,calc(var(--available-height)-0.75rem))] flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]">
              {stops.map((stop) => {
                const isSelected = stop.slug === value;

                return (
                  <Select.Item
                    key={stop.slug}
                    value={stop.slug}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors outline-none select-none ${
                      isSelected
                        ? "bg-brand-100 text-brand-950"
                        : "text-slate-900 data-highlighted:bg-slate-100"
                    }`}
                  >
                    <div className="min-w-0">
                      <Select.ItemText className="block truncate text-sm font-semibold">
                        {getPlaceName(stop.name)}
                      </Select.ItemText>
                      <p
                        className={`truncate text-xs ${
                          isSelected ? "text-brand-800" : "text-slate-500"
                        }`}
                      >
                        {stop.province}
                      </p>
                    </div>
                    <Select.ItemIndicator className="shrink-0 text-brand-700">
                      <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                    </Select.ItemIndicator>
                  </Select.Item>
                );
              })}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
