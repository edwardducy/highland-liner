-- Migration number: 0001 	 2026-11-21T11:14:50.244Z

CREATE TABLE stops (
  id         INTEGER PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE CHECK (slug <> '' AND slug NOT GLOB '*[^a-z0-9-]*'),
  name       TEXT NOT NULL,
  city       TEXT NOT NULL,
  province   TEXT NOT NULL,
  latitude   REAL NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude  REAL NOT NULL CHECK (longitude BETWEEN -180 AND 180)
) STRICT;

CREATE TABLE routes (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL
) STRICT;

CREATE TABLE route_stops (
  route_id            INTEGER NOT NULL REFERENCES routes(id),
  stop_sequence       INTEGER NOT NULL CHECK (stop_sequence >= 0),
  stop_id             INTEGER NOT NULL REFERENCES stops(id),
  minutes_from_start  INTEGER NOT NULL CHECK (minutes_from_start >= 0),
  PRIMARY KEY (route_id, stop_sequence),
  UNIQUE (route_id, stop_id)
) STRICT;

CREATE TABLE bus_classes (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE buses (
  id            INTEGER PRIMARY KEY,
  plate_number  TEXT NOT NULL UNIQUE,
  bus_class_id  INTEGER NOT NULL REFERENCES bus_classes(id),
  seat_count    INTEGER NOT NULL CHECK (seat_count > 0)
) STRICT;

CREATE TABLE trip_schedules (
  id              INTEGER PRIMARY KEY,
  route_id        INTEGER NOT NULL REFERENCES routes(id),
  bus_id          INTEGER NOT NULL REFERENCES buses(id),
  departure_time  TEXT NOT NULL CHECK (departure_time GLOB '[0-2][0-9]:[0-5][0-9]' AND departure_time <= '23:59'),
  is_active       INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
) STRICT;

CREATE TABLE trips (
  id                      INTEGER PRIMARY KEY,
  trip_schedule_id        INTEGER REFERENCES trip_schedules(id),
  route_id                INTEGER NOT NULL REFERENCES routes(id),
  bus_id                  INTEGER NOT NULL REFERENCES buses(id),
  scheduled_departure_at  TEXT NOT NULL,
  scheduled_arrival_at    TEXT NOT NULL,
  estimated_departure_at  TEXT,
  estimated_arrival_at    TEXT,
  remarks                 TEXT,
  status                  TEXT NOT NULL DEFAULT 'scheduled'
                          CHECK (status IN ('scheduled', 'cancelled')),
  CHECK (scheduled_arrival_at > scheduled_departure_at),
  CHECK (estimated_arrival_at > estimated_departure_at),
  UNIQUE (trip_schedule_id, scheduled_departure_at)
) STRICT;

CREATE INDEX trips_by_route_and_departure ON trips (route_id, scheduled_departure_at);

CREATE TABLE trip_events (
  trip_id      INTEGER NOT NULL REFERENCES trips(id),
  type         TEXT NOT NULL CHECK (type IN ('boarding', 'departed', 'arrived')),
  occurred_at  TEXT NOT NULL,
  PRIMARY KEY (trip_id, type)
) STRICT;

CREATE TABLE fares (
  route_id        INTEGER NOT NULL,
  bus_class_id    INTEGER NOT NULL REFERENCES bus_classes(id),
  from_stop_id    INTEGER NOT NULL,
  to_stop_id      INTEGER NOT NULL,
  price_centavos  INTEGER NOT NULL CHECK (price_centavos >= 0),
  PRIMARY KEY (route_id, bus_class_id, from_stop_id, to_stop_id),
  CHECK (from_stop_id <> to_stop_id),
  FOREIGN KEY (route_id, from_stop_id) REFERENCES route_stops(route_id, stop_id),
  FOREIGN KEY (route_id, to_stop_id)   REFERENCES route_stops(route_id, stop_id)
) STRICT;

CREATE TABLE staff (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  role        TEXT NOT NULL CHECK (role IN ('admin', 'agent')),
  is_active   INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE TABLE bookings (
  id                INTEGER PRIMARY KEY,
  reference         TEXT NOT NULL UNIQUE,
  trip_id           INTEGER NOT NULL REFERENCES trips(id),
  from_stop_id      INTEGER NOT NULL REFERENCES stops(id),
  to_stop_id        INTEGER NOT NULL REFERENCES stops(id),
  contact_name      TEXT NOT NULL,
  contact_mobile    TEXT NOT NULL,
  contact_email     TEXT NOT NULL,
  status            TEXT NOT NULL DEFAULT 'pending_payment'
                    CHECK (status IN ('pending_payment', 'confirmed', 'expired', 'cancelled')),
  payment_due_at    TEXT NOT NULL,
  paid_at           TEXT,
  created_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  CHECK (from_stop_id <> to_stop_id),
  CHECK (status <> 'confirmed' OR paid_at IS NOT NULL),
  UNIQUE (id, trip_id)
) STRICT;

CREATE INDEX unpaid_bookings_by_due_time
  ON bookings (payment_due_at)
  WHERE status = 'pending_payment';

CREATE TABLE tickets (
  id              INTEGER PRIMARY KEY,
  booking_id      INTEGER NOT NULL,
  trip_id         INTEGER NOT NULL,
  seat_number     INTEGER NOT NULL CHECK (seat_number > 0),
  passenger_name  TEXT NOT NULL,
  passenger_type  TEXT NOT NULL DEFAULT 'regular'
                  CHECK (passenger_type IN ('regular', 'student', 'senior', 'pwd')),
  price_centavos  INTEGER NOT NULL CHECK (price_centavos >= 0),
  voided_at       TEXT,
  FOREIGN KEY (booking_id, trip_id) REFERENCES bookings(id, trip_id)
) STRICT;

CREATE UNIQUE INDEX one_valid_ticket_per_seat
  ON tickets (trip_id, seat_number)
  WHERE voided_at IS NULL;
