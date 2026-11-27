ALTER TABLE bus_classes
  ADD COLUMN has_comfort_room INTEGER NOT NULL DEFAULT 0 CHECK (has_comfort_room IN (0, 1));
