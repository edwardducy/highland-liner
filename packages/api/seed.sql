INSERT INTO stops (id, slug, name, city, province, latitude, longitude) VALUES
  (1, 'cubao',       'Cubao Terminal',  'Quezon City', 'Metro Manila', 14.6191, 121.0560),
  (2, 'tarlac-exit', 'Tarlac Exit',     'Tarlac City', 'Tarlac',       15.4755, 120.5963),
  (3, 'baguio',      'Baguio Terminal', 'Baguio',      'Benguet',      16.4023, 120.5960);

INSERT INTO routes (id, name) VALUES
  (1, 'Cubao – Baguio'),
  (2, 'Baguio – Cubao');

INSERT INTO route_stops (route_id, stop_sequence, stop_id) VALUES
  (1, 0, 1), (1, 1, 2), (1, 2, 3),
  (2, 0, 3), (2, 1, 2), (2, 2, 1);

INSERT INTO bus_classes (id, name) VALUES
  (1, 'Regular Aircon'),
  (2, 'Deluxe');

INSERT INTO buses (id, plate_number, bus_class_id, seat_count) VALUES
  (1, 'ABC 1234', 1, 49),
  (2, 'XYZ 5678', 2, 41);

INSERT INTO fares (route_id, bus_class_id, from_stop_id, to_stop_id, price_centavos) VALUES
  (1, 1, 1, 2, 32500), (1, 1, 1, 3, 65000), (1, 1, 2, 3, 33000),
  (1, 2, 1, 2, 40000), (1, 2, 1, 3, 80000), (1, 2, 2, 3, 41000),
  (2, 1, 3, 2, 33000), (2, 1, 3, 1, 65000), (2, 1, 2, 1, 32500),
  (2, 2, 3, 2, 41000), (2, 2, 3, 1, 80000), (2, 2, 2, 1, 40000);

INSERT INTO trips (id, route_id, bus_id, scheduled_departure_at, scheduled_arrival_at,
                   estimated_departure_at, estimated_arrival_at, remarks, status) VALUES
  (1, 1, 1, '2026-12-01T14:00:00Z', '2026-12-01T19:00:00Z', NULL, NULL, NULL, 'scheduled'),
  (2, 1, 2, '2026-12-01T15:00:00Z', '2026-12-01T20:00:00Z',
            '2026-12-01T16:30:00Z', '2026-12-01T21:30:00Z', 'Traffic along NLEX', 'scheduled'),
  (3, 2, 1, '2026-12-02T02:00:00Z', '2026-12-02T07:00:00Z', NULL, NULL, NULL, 'scheduled'),
  (4, 1, 2, '2026-12-02T14:00:00Z', '2026-12-02T19:00:00Z', NULL, NULL,
            'Cancelled due to Typhoon Signal No. 2', 'cancelled');

INSERT INTO staff (id, name, email, role) VALUES
  (1, 'Maria Admin',     'admin@example.com',      'admin'),
  (2, 'Jun Dispatcher',  'dispatcher@example.com', 'dispatcher');

INSERT INTO bookings (id, reference, trip_id, from_stop_id, to_stop_id,
                      contact_name, contact_mobile, contact_email, status, payment_due_at) VALUES
  (1, 'SHT-7K3QX', 1, 1, 3, 'Ana Santos',  '09171234567', 'ana@example.com',   'confirmed',       '2026-11-22T02:15:00Z'),
  (2, 'SHT-P2M8D', 1, 2, 3, 'Pedro Cruz',  '09181234567', 'pedro@example.com', 'pending_payment', '2026-11-30T02:15:00Z'),
  (3, 'SHT-W4N6R', 1, 1, 3, 'Lito Reyes',  '09191234567', 'lito@example.com',  'expired',         '2026-11-22T01:15:00Z');

INSERT INTO tickets (booking_id, trip_id, seat_number, passenger_name, passenger_type, price_centavos, voided_at) VALUES
  (1, 1, 12, 'Ana Santos',   'regular', 65000, NULL),
  (1, 1, 13, 'Rosa Santos',  'senior',  52000, NULL),
  (1, 1, 14, 'Jun Santos',   'student', 52000, NULL),
  (2, 1, 30, 'Pedro Cruz',   'regular', 33000, NULL),
  (3, 1, 20, 'Lito Reyes',   'regular', 65000, '2026-11-22T01:15:00Z');
