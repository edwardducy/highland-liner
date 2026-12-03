import type { ReactNode } from "react";

export const inputClassName =
  "h-12 w-full rounded-xl border border-slate-500 bg-white px-3.5 text-base text-slate-900 transition-colors outline-none focus-visible:border-brand-600 focus-visible:ring-3 focus-visible:ring-brand-600/20 aria-invalid:border-red-600 aria-invalid:ring-3 aria-invalid:ring-red-600/15";

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold text-slate-900">
        {label}
      </label>
      {hint !== undefined && (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-slate-600">
          {hint}
        </p>
      )}
      {error !== undefined && (
        <p id={`${id}-error`} className="text-sm font-semibold text-red-700">
          <span className="sr-only">Error: </span>
          {error}
        </p>
      )}
      {children}
    </div>
  );
}

export function describedBy(id: string, hasHint: boolean, error: string | undefined) {
  const ids = [hasHint ? `${id}-hint` : null, error !== undefined ? `${id}-error` : null].filter(
    (value) => value !== null,
  );

  return ids.length > 0 ? ids.join(" ") : undefined;
}
