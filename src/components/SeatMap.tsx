import type { SeatLayout } from "#shared/schemas";

type SeatMapProps = {
  layout: SeatLayout;
  takenSeats: number[];
  selectedSeats: number[];
  canAddSeats: boolean;
  onToggleSeat: (seatNumber: number) => void;
};

type SeatRow = {
  left: number[];
  right: number[];
};

type BusPlan = {
  rows: SeatRow[];
  backRow: number[];
  comfortRoomStart: number;
  comfortRoomRows: number;
};

const SEAT_SIZE = "3rem";

export function SeatMap({
  layout,
  takenSeats,
  selectedSeats,
  canAddSeats,
  onToggleSeat,
}: SeatMapProps) {
  const plan = buildBusPlan(layout);
  const columnCount = layout.left_seats_per_row + 1 + layout.right_seats_per_row;
  const rightStart = layout.left_seats_per_row + 2;
  const comfortRoomTextSize = layout.right_seats_per_row === 1 ? "text-xs" : "text-sm";

  function renderSeat(seatNumber: number) {
    const isSelected = selectedSeats.includes(seatNumber);

    return (
      <Seat
        seatNumber={seatNumber}
        isTaken={takenSeats.includes(seatNumber)}
        isSelected={isSelected}
        isLocked={!canAddSeats && !isSelected}
        onToggle={onToggleSeat}
      />
    );
  }

  return (
    <div
      className="mx-auto grid w-fit gap-2.5"
      style={{ gridTemplateColumns: `repeat(${columnCount}, ${SEAT_SIZE})` }}
    >
      {plan.rows.map((row, rowIndex) => (
        <div key={row.left[0]} className="contents">
          {row.left.map((seatNumber, index) => (
            <div key={seatNumber} style={{ gridColumnStart: index === 0 ? 1 : undefined }}>
              {renderSeat(seatNumber)}
            </div>
          ))}
          {rowIndex === plan.comfortRoomStart && (
            <div
              className={`flex items-center justify-center rounded-xl bg-slate-50 text-center text-slate-500 ring-[1.5px] ring-slate-200 ring-inset ${comfortRoomTextSize}`}
              style={{
                gridColumn: `${rightStart} / span ${layout.right_seats_per_row}`,
                gridRow: `span ${plan.comfortRoomRows}`,
              }}
            >
              Comfort Room
            </div>
          )}
          {row.right.map((seatNumber, index) => (
            <div key={seatNumber} style={{ gridColumnStart: index === 0 ? rightStart : undefined }}>
              {renderSeat(seatNumber)}
            </div>
          ))}
        </div>
      ))}
      {plan.backRow.length > 0 && (
        <div className="col-span-full flex justify-between">
          {plan.backRow.map((seatNumber) => (
            <div key={seatNumber}>{renderSeat(seatNumber)}</div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SeatLegend() {
  return (
    <ul className="flex gap-4 text-sm text-slate-600">
      <li className="flex items-center gap-1.5">
        <span className="size-4 rounded bg-white ring-[1.5px] ring-slate-400 ring-inset" />
        Open
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-4 rounded bg-brand-700" />
        Yours
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-4 rounded bg-slate-200" />
        Taken
      </li>
    </ul>
  );
}

type SeatProps = {
  seatNumber: number;
  isTaken: boolean;
  isSelected: boolean;
  isLocked: boolean;
  onToggle: (seatNumber: number) => void;
};

function Seat({ seatNumber, isTaken, isSelected, isLocked, onToggle }: SeatProps) {
  let className =
    "bg-white font-semibold text-slate-900 ring-[1.5px] ring-slate-400 ring-inset hover:ring-brand-600";
  let label = `Seat ${seatNumber}`;

  if (isTaken) {
    className = "cursor-not-allowed bg-slate-200 text-slate-500";
    label = `Seat ${seatNumber}, taken`;
  } else if (isLocked) {
    className = "cursor-not-allowed bg-white text-slate-400 ring-[1.5px] ring-slate-200 ring-inset";
  }

  if (isSelected) {
    className = "bg-brand-700 font-semibold text-white";
  }

  if (isTaken && isSelected) {
    className = "bg-red-50 font-semibold text-red-800 ring-2 ring-red-600 ring-inset";
    label = `Seat ${seatNumber}, just taken by someone else. Tap to remove it`;
  }

  return (
    <button
      type="button"
      disabled={(isTaken || isLocked) && !isSelected}
      aria-pressed={isSelected}
      aria-label={label}
      onClick={() => onToggle(seatNumber)}
      className={`flex size-12 items-center justify-center rounded-xl text-[15px] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${className}`}
    >
      {seatNumber}
    </button>
  );
}

function getComfortRoomRows(layout: SeatLayout, seatsInRows: number): number {
  if (!layout.has_comfort_room) {
    return 0;
  }

  const seatsPerRow = layout.left_seats_per_row + layout.right_seats_per_row;

  for (let rowCount = 2; rowCount < 2 + seatsPerRow; rowCount++) {
    if ((seatsInRows + rowCount * layout.right_seats_per_row) % seatsPerRow === 0) {
      return rowCount;
    }
  }

  return 0;
}

function buildBusPlan(layout: SeatLayout): BusPlan {
  const seatsPerRow = layout.left_seats_per_row + layout.right_seats_per_row;
  const seatsInRows = layout.seat_count - layout.back_row_seats;
  const comfortRoomRows = getComfortRoomRows(layout, seatsInRows);
  const rowCount = (seatsInRows + comfortRoomRows * layout.right_seats_per_row) / seatsPerRow;
  const comfortRoomStart = comfortRoomRows > 0 ? Math.ceil((rowCount - comfortRoomRows) / 2) : -1;

  const rows: SeatRow[] = [];
  let seatNumber = 1;

  for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
    const left: number[] = [];
    const right: number[] = [];
    const isComfortRoomRow =
      rowIndex >= comfortRoomStart && rowIndex < comfortRoomStart + comfortRoomRows;

    for (let index = 0; index < layout.left_seats_per_row; index++) {
      left.push(seatNumber);
      seatNumber++;
    }

    if (!isComfortRoomRow) {
      for (let index = 0; index < layout.right_seats_per_row; index++) {
        right.push(seatNumber);
        seatNumber++;
      }
    }

    rows.push({ left, right });
  }

  const backRow: number[] = [];

  while (seatNumber <= layout.seat_count) {
    backRow.push(seatNumber);
    seatNumber++;
  }

  return { rows, backRow, comfortRoomStart, comfortRoomRows };
}
