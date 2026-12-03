-- Migration number: 0006 	 2026-12-04T00:00:00.000Z

ALTER TABLE bookings
  ADD COLUMN payment_method TEXT CHECK (payment_method IN ('gcash', 'maya', 'card'));
