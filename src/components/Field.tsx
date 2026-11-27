import type { ReactNode } from "react";

export const inputClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-slate-900 focus-visible:border-brand-600 focus-visible:outline-2 focus-visible:outline-brand-100 aria-invalid:border-red-600";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error !== undefined && (
        <p id={`${id}-error`} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
