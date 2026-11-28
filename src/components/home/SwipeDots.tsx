type SwipeDotsProps = {
  count: number;
  visibleIndex: number;
  className?: string;
};

export function SwipeDots({ count, visibleIndex, className = "" }: SwipeDotsProps) {
  const indexes = Array.from({ length: count }, (_, index) => index);

  return (
    <div aria-hidden="true" className={`mt-4 flex justify-center gap-1.5 ${className}`}>
      {indexes.map((index) => (
        <span
          key={index}
          className={`h-1.5 rounded-full transition-all ${index === visibleIndex ? "w-5 bg-brand-700" : "w-1.5 bg-brand-900/15"}`}
        />
      ))}
    </div>
  );
}

export function getVisibleIndex(list: HTMLElement, count: number): number {
  const cardWidth = list.scrollWidth / count;
  return Math.round(list.scrollLeft / cardWidth);
}
