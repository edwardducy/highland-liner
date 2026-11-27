import { Mountain } from "lucide-react";

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const textColor = tone === "dark" ? "text-brand-900" : "text-white";

  return (
    <span className={`flex items-center gap-2 ${textColor}`}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand-600 text-white">
        <Mountain size={20} strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="text-base leading-none font-bold tracking-tight whitespace-nowrap sm:text-lg">
        Highland Liner
      </span>
    </span>
  );
}
