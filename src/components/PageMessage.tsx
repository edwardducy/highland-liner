import type { ReactNode } from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";

type PageMessageProps = {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
};

export function PageMessage({ title, children, action }: PageMessageProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-12">
      <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
      {children !== undefined && <p className="text-slate-700">{children}</p>}
      <div className="mt-2">
        {action ?? (
          <Link
            to="/"
            className={buttonVariants({ size: "lg", className: "bg-brand-700 hover:bg-brand-800" })}
          >
            Search for a trip
          </Link>
        )}
      </div>
    </div>
  );
}
