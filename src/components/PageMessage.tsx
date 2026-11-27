import type { ReactNode } from "react";
import { Link } from "react-router";

type PageMessageProps = {
  title: string;
  children?: ReactNode;
};

export function PageMessage({ title, children }: PageMessageProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children !== undefined && <p className="text-slate-700">{children}</p>}
      <Link to="/" className="font-semibold text-brand-700 underline">
        Search for a trip
      </Link>
    </div>
  );
}
