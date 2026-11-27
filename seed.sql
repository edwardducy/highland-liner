INSERT INTO stops (id, slug, name, city, province, address, latitude, longitude) VALUES
  (1, 'cubao',       'Cubao Terminal',  'Quezon City', 'Metro Manila', 'EDSA corner New York Avenue, Cubao, Quezon City', 14.6191, 121.0560),
  (2, 'tarlac-exit', 'Tarlac Exit',     'Tarlac City', 'Tarlac',       'Bus stop at the SCTEX Tarlac Exit, Tarlac City',  15.4755, 120.5963),
  (3, 'baguio',      'Baguio Terminal', 'Baguio',      'Benguet',      'Governor Pack Road, Baguio City',                 16.4023, 120.5960);

INSERT INTO routes (id, name) VALUES
  (1, 'Cubao – Baguio'),
  (2, 'Baguio – Cubao');

INSERT INTO route_stops (route_id, stop_sequence, stop_id, minutes_from_start) VALUES
  (1, 0, 1, 0), (1, 1, 2, 120), (1, 2, 3, 300),
  (2, 0, 3, 0), (2, 1, 2, 180), (2, 2, 1, 300);

INSERT INTO bus_classes (id, name, left_seats_per_row, right_seats_per_row, back_row_seats) VALUES
  (1, 'Regular Aircon', 2, 2, 5),
  (2, 'Deluxe',         2, 1, 5);

INSERT INTO buses (id, plate_number, bus_class_id, seat_count) VALUES
  (1, 'ABC 1234', 1, 49),
  (2, 'XYZ 5678', 2, 41);

INSERT INTO fares (route_id, bus_class_id, from_stop_id, to_stop_id, price_centavos) VALUES
  (1, 1, 1, 2, 32500), (1, 1, 1, 3, 65000), (1, 1, 2, 3, 33000),
  (1, 2, 1, 2, 40000), (1, 2, 1, 3, 80000), (1, 2, 2, 3, 41000),
  (2, 1, 3, 2, 33000), (2, 1, 3, 1, 65000), (2, 1, 2, 1, 32500),
  (2, 2, 3, 2, 41000), (2, 2, 3, 1, 80000), (2, 2, 2, 1, 40000);

INSERT INTO trip_schedules (id, route_id, bus_id, departure_time) VALUES
  (1, 1, 1, '22:00'),
  (2, 1, 2, '23:00'),
  (3, 2, 1, '10:00'),
  (4, 2, 2, '11:00');

WITH seed_trips (id, trip_schedule_id, days_from_today) AS (
  VALUES (1, 1, 1), (2, 2, 1), (3, 3, 2), (4, 2, 2), (5, 1, -1)
)
INSERT INTO trips (id, trip_schedule_id, route_id, bus_id, scheduled_departure_at, scheduled_arrival_at)
SELECT
  seed_trips.id,
  trip_schedules.id,
  trip_schedules.route_id,
  trip_schedules.bus_id,
  strftime('%Y-%m-%dT%H:%M:%SZ', date('now', '+8 hours', seed_trips.days_from_today || ' days') || ' ' || trip_schedules.departure_time, '-8 hours'),
  strftime('%Y-%m-%dT%H:%M:%SZ', date('now', '+8 hours', seed_trips.days_from_today || ' days') || ' ' || trip_schedules.departure_time, '-8 hours',
           (SELECT max(minutes_from_start) FROM route_stops WHERE route_stops.route_id = trip_schedules.route_id) || ' minutes')
FROM seed_trips
JOIN trip_schedules ON trip_schedules.id = seed_trips.trip_schedule_id;

UPDATE trips
SET estimated_departure_at = strftime('%Y-%m-%dT%H:%M:%SZ', scheduled_departure_at, '+90 minutes'),
    estimated_arrival_at   = strftime('%Y-%m-%dT%H:%M:%SZ', scheduled_arrival_at, '+90 minutes'),
    remarks = 'Traffic along NLEX'
WHERE id = 2;

UPDATE trips SET status = 'cancelled', remarks = 'Cancelled due to Typhoon Signal No. 2' WHERE id = 4;

INSERT INTO trip_events (trip_id, type, occurred_at)
SELECT 5, 'departed', scheduled_departure_at FROM trips WHERE id = 5
UNION ALL
SELECT 5, 'arrived', scheduled_arrival_at FROM trips WHERE id = 5;

INSERT INTO staff (id, name, email, role) VALUES
  (1, 'Maria Admin', 'admin@example.com', 'admin'),
  (2, 'Jun Agent',   'agent@example.com', 'agent');

INSERT INTO bookings (id, reference, trip_id, from_stop_id, to_stop_id,
                      contact_name, contact_mobile, contact_email, status, payment_due_at, paid_at) VALUES
  (1, 'SHT-7K3QX', 1, 1, 3, 'Ana Santos', '09171234567', 'ana@example.com',   'confirmed',
      strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day', '+15 minutes'), strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day', '+5 minutes')),
  (2, 'SHT-P2M8D', 1, 2, 3, 'Pedro Cruz', '09181234567', 'pedro@example.com', 'pending_payment',
      strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+15 minutes'), NULL),
  (3, 'SHT-W4N6R', 1, 1, 3, 'Lito Reyes', '09191234567', 'lito@example.com',  'expired',
      strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 hours'), NULL);

INSERT INTO tickets (booking_id, trip_id, seat_number, passenger_name, passenger_type, price_centavos, voided_at) VALUES
  (1, 1, 12, 'Ana Santos',  'regular', 65000, NULL),
  (1, 1, 13, 'Rosa Santos', 'senior',  52000, NULL),
  (1, 1, 14, 'Jun Santos',  'student', 52000, NULL),
  (2, 1, 30, 'Pedro Cruz',  'regular', 33000, NULL),
  (3, 1, 20, 'Lito Reyes',  'regular', 65000, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 hours'));
