INSERT INTO stops (id, slug, name, city, province, address, latitude, longitude) VALUES
  (1, 'cubao',       'Cubao Terminal',  'Quezon City', 'Metro Manila', 'EDSA corner New York Avenue, Cubao, Quezon City', 14.6191, 121.0560),
  (2, 'tarlac-exit', 'Tarlac Exit',     'Tarlac City', 'Tarlac',       'Bus stop at the SCTEX Tarlac Exit, Tarlac City',  15.4755, 120.5963),
  (3, 'baguio',      'Baguio Terminal', 'Baguio',      'Benguet',      'Governor Pack Road, Baguio City',                 16.4023, 120.5960),
  (4, 'pasay',       'Pasay Terminal',  'Pasay',       'Metro Manila', 'EDSA corner Taft Avenue, Pasay',                  14.5378, 121.0014),
  (5, 'banaue',      'Banaue Terminal', 'Banaue',      'Ifugao',       'Poblacion, Banaue, Ifugao',                       16.9192, 121.0586),
  (6, 'sagada',      'Sagada Terminal', 'Sagada',      'Mountain Province', 'Poblacion, Sagada, Mountain Province',      17.0844, 120.9017);

INSERT INTO routes (id, name, via) VALUES
  (1, 'Cubao – Baguio',  'TPLEX'),
  (2, 'Baguio – Cubao',  'TPLEX'),
  (3, 'Pasay – Baguio',  'Skyway and TPLEX'),
  (4, 'Baguio – Pasay',  'TPLEX and Skyway'),
  (5, 'Cubao – Banaue',  'Dalton Pass'),
  (6, 'Banaue – Cubao',  'Dalton Pass'),
  (7, 'Baguio – Sagada', 'Halsema Highway'),
  (8, 'Sagada – Baguio', 'Halsema Highway');

INSERT INTO route_stops (route_id, stop_sequence, stop_id, minutes_from_start) VALUES
  (1, 0, 1, 0), (1, 1, 2, 120), (1, 2, 3, 300),
  (2, 0, 3, 0), (2, 1, 2, 180), (2, 2, 1, 300),
  (3, 0, 4, 0), (3, 1, 2, 150), (3, 2, 3, 330),
  (4, 0, 3, 0), (4, 1, 2, 180), (4, 2, 4, 330),
  (5, 0, 1, 0), (5, 1, 5, 540),
  (6, 0, 5, 0), (6, 1, 1, 540),
  (7, 0, 3, 0), (7, 1, 6, 360),
  (8, 0, 6, 0), (8, 1, 3, 360);

INSERT INTO bus_classes (id, name, left_seats_per_row, right_seats_per_row, back_row_seats, has_comfort_room) VALUES
  (1, 'Regular Aircon', 2, 2, 5, 0),
  (2, 'Deluxe',         2, 2, 0, 1),
  (3, 'First Class',    2, 1, 2, 1);

INSERT INTO buses (id, plate_number, bus_class_id, seat_count) VALUES
  (1, 'ABC 1234', 1, 49),
  (2, 'XYZ 5678', 2, 40),
  (3, 'NBC 2041', 1, 49),
  (4, 'NBD 3187', 2, 40),
  (5, 'NCA 4520', 2, 40),
  (6, 'NCB 5618', 1, 49),
  (7, 'NCC 6702', 1, 49),
  (8, 'NCD 7815', 3, 29);

INSERT INTO fares (route_id, bus_class_id, from_stop_id, to_stop_id, price_centavos) VALUES
  (1, 1, 1, 2, 32500), (1, 1, 1, 3, 65000), (1, 1, 2, 3, 33000),
  (1, 2, 1, 2, 40000), (1, 2, 1, 3, 80000), (1, 2, 2, 3, 41000),
  (2, 1, 3, 2, 33000), (2, 1, 3, 1, 65000), (2, 1, 2, 1, 32500),
  (2, 2, 3, 2, 41000), (2, 2, 3, 1, 80000), (2, 2, 2, 1, 40000),
  (1, 3, 1, 2, 52500), (1, 3, 1, 3, 105000), (1, 3, 2, 3, 53500),
  (2, 3, 3, 2, 53500), (2, 3, 3, 1, 105000), (2, 3, 2, 1, 52500),
  (3, 1, 4, 2, 35000), (3, 1, 4, 3, 70000), (3, 1, 2, 3, 33000),
  (3, 2, 4, 2, 43000), (3, 2, 4, 3, 85000), (3, 2, 2, 3, 41000),
  (4, 1, 3, 2, 33000), (4, 1, 3, 4, 70000), (4, 1, 2, 4, 35000),
  (4, 2, 3, 2, 41000), (4, 2, 3, 4, 85000), (4, 2, 2, 4, 43000),
  (5, 2, 1, 5, 90000),
  (6, 2, 5, 1, 90000),
  (7, 1, 3, 6, 45000),
  (8, 1, 6, 3, 45000);

INSERT INTO trip_schedules (id, route_id, bus_id, departure_time) VALUES
  (1, 1, 1, '22:00'),
  (2, 1, 2, '23:00'),
  (3, 2, 1, '10:00'),
  (4, 2, 2, '11:00'),
  (5, 3, 3, '21:00'),
  (6, 3, 4, '23:30'),
  (7, 4, 3, '09:00'),
  (8, 4, 4, '13:00'),
  (9, 5, 5, '22:00'),
  (10, 6, 5, '19:00'),
  (11, 7, 6, '06:00'),
  (12, 7, 7, '09:00'),
  (13, 8, 6, '13:00'),
  (14, 8, 7, '16:00'),
  (15, 1, 8, '21:30'),
  (16, 2, 8, '12:00');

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
  (1, 'HL-7K3QX', 1, 1, 3, 'Ana Santos', '09171234567', 'ana@example.com',   'confirmed',
      strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day', '+15 minutes'), strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day', '+5 minutes')),
  (2, 'HL-P2M8D', 1, 2, 3, 'Pedro Cruz', '09181234567', 'pedro@example.com', 'pending_payment',
      strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+15 minutes'), NULL),
  (3, 'HL-W4N6R', 1, 1, 3, 'Lito Reyes', '09191234567', 'lito@example.com',  'expired',
      strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 hours'), NULL);

INSERT INTO tickets (booking_id, trip_id, seat_number, passenger_name, passenger_type, price_centavos, voided_at) VALUES
  (1, 1, 12, 'Ana Santos',  'regular', 65000, NULL),
  (1, 1, 13, 'Rosa Santos', 'senior',  52000, NULL),
  (1, 1, 14, 'Jun Santos',  'student', 52000, NULL),
  (2, 1, 30, 'Pedro Cruz',  'regular', 33000, NULL),
  (3, 1, 20, 'Lito Reyes',  'regular', 65000, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 hours'));
