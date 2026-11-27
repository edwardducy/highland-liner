-- Migration number: 0002 	 2026-11-27T13:31:25.337Z

ALTER TABLE bus_classes
  ADD COLUMN left_seats_per_row INTEGER NOT NULL DEFAULT 2 CHECK (left_seats_per_row > 0);

ALTER TABLE bus_classes
  ADD COLUMN right_seats_per_row INTEGER NOT NULL DEFAULT 2 CHECK (right_seats_per_row > 0);

ALTER TABLE bus_classes
  ADD COLUMN back_row_seats INTEGER NOT NULL DEFAULT 0 CHECK (back_row_seats >= 0);
