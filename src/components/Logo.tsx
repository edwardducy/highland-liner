type LogoProps = {
  tone?: "dark" | "light";
};

export function Logo({ tone = "dark" }: LogoProps) {
  const tileColor = tone === "dark" ? "fill-brand-700" : "fill-white";
  const markColor = tone === "dark" ? "stroke-white" : "stroke-brand-700";
  const textColor = tone === "dark" ? "text-brand-900" : "text-white";

  return (
    <span className={`flex items-center gap-2 sm:gap-2.5 ${textColor}`}>
      <LogoMark tileColor={tileColor} markColor={markColor} className="size-8 shrink-0 sm:size-9" />
      <span className="font-display text-base leading-none font-extrabold tracking-tight whitespace-nowrap max-[359px]:sr-only sm:text-[1.15rem]">
        Highland Liner
      </span>
    </span>
  );
}

type LogoMarkProps = {
  tileColor: string;
  markColor: string;
  className: string;
};

export function LogoMark({ tileColor, markColor, className }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" className={tileColor} />
      <g
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={markColor}
      >
        <path d="M6 31 20 10l14 21" />
        <path d="M11 31 20 17.5 29 31" />
        <path d="M16 31 20 25l4 6" />
      </g>
    </svg>
  );
}
