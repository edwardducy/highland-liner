import type { SeatLayout } from "#shared/schemas";

type SeatMapProps = {
  layout: SeatLayout;
  takenSeats: number[];
  selectedSeats: number[];
  onToggleSeat: (seatNumber: number) => void;
};

type SeatRow = {
  left: number[];
  right: number[];
};

export function SeatMap({ layout, takenSeats, selectedSeats, onToggleSeat }: SeatMapProps) {
  const { rows, backRow } = buildSeatRows(layout);

  function renderSeat(seatNumber: number) {
    return (
      <Seat
        key={seatNumber}
        seatNumber={seatNumber}
        isTaken={takenSeats.includes(seatNumber)}
        isSelected={selectedSeats.includes(seatNumber)}
        onToggle={onToggleSeat}
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-fit rounded-3xl border-2 border-slate-300 bg-slate-50 p-3">
        <p className="mb-3 rounded-lg bg-slate-200 py-1 text-center text-xs font-semibold text-slate-600">
          Front of the bus
        </p>
        <div className="flex flex-col gap-2">
          {rows.map((row) => (
            <div key={row.left[0]} className="flex justify-between gap-6">
              <div className="flex gap-2">{row.left.map(renderSeat)}</div>
              <div className="flex gap-2">{row.right.map(renderSeat)}</div>
            </div>
          ))}
          {backRow.length > 0 && (
            <div className="flex justify-between gap-2">{backRow.map(renderSeat)}</div>
          )}
        </div>
        {layout.has_comfort_room && (
          <p className="mt-3 rounded-lg bg-slate-200 py-1 text-center text-xs font-semibold text-slate-600">
            Comfort room
          </p>
        )}
      </div>

      <ul className="flex gap-4 text-xs text-slate-600">
        <li className="flex items-center gap-1">
          <span className="size-4 rounded bg-white ring-1 ring-slate-400" /> Available
        </li>
        <li className="flex items-center gap-1">
          <span className="size-4 rounded bg-brand-600" /> Your seat
        </li>
        <li className="flex items-center gap-1">
          <span className="size-4 rounded bg-slate-300" /> Taken
        </li>
      </ul>
    </div>
  );
}

type SeatProps = {
  seatNumber: number;
  isTaken: boolean;
  isSelected: boolean;
  onToggle: (seatNumber: number) => void;
};

function Seat({ seatNumber, isTaken, isSelected, onToggle }: SeatProps) {
  const isLostSeat = isTaken && isSelected;

  let className = "bg-white text-slate-900 ring-1 ring-slate-400 hover:ring-brand-600";
  let label = `Seat ${seatNumber}`;

  if (isTaken) {
    className = "cursor-not-allowed bg-slate-300 text-slate-500";
    label = `Seat ${seatNumber}, taken`;
  }

  if (isSelected) {
    className = "bg-brand-600 text-white";
  }

  if (isLostSeat) {
    className = "bg-red-100 text-red-800 ring-2 ring-red-600";
    label = `Seat ${seatNumber}, just taken by someone else. Tap to remove it`;
  }

  return (
    <button
      type="button"
      disabled={isTaken && !isSelected}
      aria-pressed={isSelected}
      aria-label={label}
      onClick={() => onToggle(seatNumber)}
      className={`size-11 rounded-lg text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${className}`}
    >
      {seatNumber}
    </button>
  );
}

function buildSeatRows(layout: SeatLayout): { rows: SeatRow[]; backRow: number[] } {
  const seatsPerRow = layout.left_seats_per_row + layout.right_seats_per_row;
  const rowCount = Math.floor((layout.seat_count - layout.back_row_seats) / seatsPerRow);
  const rows: SeatRow[] = [];
  let seatNumber = 1;

  for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
    const left: number[] = [];
    const right: number[] = [];

    for (let index = 0; index < layout.left_seats_per_row; index++) {
      left.push(seatNumber);
      seatNumber++;
    }

    for (let index = 0; index < layout.right_seats_per_row; index++) {
      right.push(seatNumber);
      seatNumber++;
    }

    rows.push({ left, right });
  }

  const backRow: number[] = [];

  while (seatNumber <= layout.seat_count) {
    backRow.push(seatNumber);
    seatNumber++;
  }

  return { rows, backRow };
}
