import { Fragment } from "react";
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
  comfortRoomRows: number;
};

type BusPlan = {
  rows: SeatRow[];
  backRow: number[];
};

const SEAT_SIZE = "3rem";
const MIN_COMFORT_ROOM_ROWS = 2;

export function SeatMap({
  layout,
  takenSeats,
  selectedSeats,
  canAddSeats,
  onToggleSeat,
}: SeatMapProps) {
  const { rows, backRow } = buildBusPlan(layout);
  const columnCount = layout.left_seats_per_row + 1 + layout.right_seats_per_row;
  const firstRightColumn = layout.left_seats_per_row + 2;
  const comfortRoomLabel = layout.right_seats_per_row === 1 ? "CR" : "Comfort room";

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

  function renderPlacedSeat(seatNumber: number, gridRow: number, gridColumn: number) {
    return (
      <div key={seatNumber} style={{ gridRow, gridColumn }}>
        {renderSeat(seatNumber)}
      </div>
    );
  }

  return (
    <div className="mx-auto w-fit">
      <p className="mb-4 flex items-center gap-3 text-sm font-semibold text-slate-700">
        <span className="h-px flex-1 bg-slate-300" />
        Front of bus
        <span className="h-px flex-1 bg-slate-300" />
      </p>
      <div
        className="grid gap-2.5"
        style={{ gridTemplateColumns: `repeat(${columnCount}, ${SEAT_SIZE})` }}
      >
        {rows.map((row, rowIndex) => {
          const gridRow = rowIndex + 1;

          return (
            <Fragment key={row.left[0]}>
              {row.left.map((seatNumber, index) =>
                renderPlacedSeat(seatNumber, gridRow, index + 1),
              )}
              {row.right.map((seatNumber, index) =>
                renderPlacedSeat(seatNumber, gridRow, firstRightColumn + index),
              )}
              {row.comfortRoomRows > 0 && (
                <div
                  className={`flex items-center justify-center rounded-xl bg-slate-100 text-center text-slate-700 text-sm`}
                  style={{
                    gridRow: `${gridRow} / span ${row.comfortRoomRows}`,
                    gridColumn: `${firstRightColumn} / span ${layout.right_seats_per_row}`,
                  }}
                >
                  {comfortRoomLabel}
                </div>
              )}
            </Fragment>
          );
        })}
        {backRow.length > 0 && (
          <div
            className="flex justify-between"
            style={{ gridRow: rows.length + 1, gridColumn: "1 / -1" }}
          >
            {backRow.map((seatNumber) => (
              <div key={seatNumber}>{renderSeat(seatNumber)}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SeatLegend() {
  return (
    <ul className="flex gap-4 text-sm text-slate-700">
      <li className="flex items-center gap-1.5">
        <span className="size-4 rounded bg-white ring-[1.5px] ring-slate-500 ring-inset" />
        Open
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-4 rounded bg-brand-700" />
        Yours
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-4 rounded bg-slate-300" />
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
    "bg-white font-semibold text-slate-900 ring-[1.5px] ring-slate-500 ring-inset hover:bg-brand-50 hover:ring-brand-700";
  let label = `Seat ${seatNumber}`;

  if (isTaken) {
    className = "cursor-not-allowed bg-slate-300 text-slate-700";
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

// Choose the smallest comfort-room height (>= 2 rows) that keeps the last regular row full.
// Falls back to MIN_COMFORT_ROOM_ROWS if no exact fit exists, and buildBusPlan rounds up rows safely.
function getComfortRoomRows(layout: SeatLayout, seatsInRows: number): number {
  if (!layout.has_comfort_room) {
    return 0;
  }

  const seatsPerRow = layout.left_seats_per_row + layout.right_seats_per_row;

  for (
    let rowCount = MIN_COMFORT_ROOM_ROWS;
    rowCount < MIN_COMFORT_ROOM_ROWS + seatsPerRow;
    rowCount++
  ) {
    if ((seatsInRows + rowCount * layout.right_seats_per_row) % seatsPerRow === 0) {
      return rowCount;
    }
  }

  return MIN_COMFORT_ROOM_ROWS;
}

function buildBusPlan(layout: SeatLayout): BusPlan {
  const seatsPerRow = layout.left_seats_per_row + layout.right_seats_per_row;
  const seatsInRows = layout.seat_count - layout.back_row_seats;
  const comfortRoomRows = getComfortRoomRows(layout, seatsInRows);
  const rowCount = Math.ceil(
    (seatsInRows + comfortRoomRows * layout.right_seats_per_row) / seatsPerRow,
  );
  const firstComfortRoomRow = Math.ceil((rowCount - comfortRoomRows) / 2);
  const lastComfortRoomRow = firstComfortRoomRow + comfortRoomRows - 1;

  const rows: SeatRow[] = [];
  let seatNumber = 1;

  for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
    const left: number[] = [];
    const right: number[] = [];
    const isComfortRoomRow =
      comfortRoomRows > 0 && rowIndex >= firstComfortRoomRow && rowIndex <= lastComfortRoomRow;

    for (let index = 0; index < layout.left_seats_per_row && seatNumber <= seatsInRows; index++) {
      left.push(seatNumber);
      seatNumber++;
    }

    if (!isComfortRoomRow) {
      for (
        let index = 0;
        index < layout.right_seats_per_row && seatNumber <= seatsInRows;
        index++
      ) {
        right.push(seatNumber);
        seatNumber++;
      }
    }

    const startsComfortRoom = comfortRoomRows > 0 && rowIndex === firstComfortRoomRow;
    rows.push({ left, right, comfortRoomRows: startsComfortRoom ? comfortRoomRows : 0 });
  }

  const backRow: number[] = [];

  while (seatNumber <= layout.seat_count) {
    backRow.push(seatNumber);
    seatNumber++;
  }

  return { rows, backRow };
}
