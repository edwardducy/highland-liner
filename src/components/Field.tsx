import type { ReactNode } from "react";

export const inputClassName =
  "h-12 w-full rounded-xl border border-input bg-white px-3.5 text-base text-foreground shadow-xs transition-colors outline-none focus-visible:border-brand-600 focus-visible:ring-3 focus-visible:ring-brand-600/20 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      {children}
      {error !== undefined && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
