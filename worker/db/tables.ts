import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { BOOKING_STATUSES, PASSENGER_TYPES, PAYMENT_METHODS, TRIP_STATUSES } from "#shared/schemas";

const currentTimestamp = sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`;

export const stops = sqliteTable("stops", {
  id: integer().primaryKey(),
  slug: text().notNull(),
  name: text().notNull(),
  city: text().notNull(),
  province: text().notNull(),
  address: text().notNull().default(""),
  latitude: real().notNull(),
  longitude: real().notNull(),
});

export const routes = sqliteTable("routes", {
  id: integer().primaryKey(),
  name: text().notNull(),
  via: text().notNull().default(""),
});

export const route_stops = sqliteTable("route_stops", {
  route_id: integer().notNull(),
  stop_sequence: integer().notNull(),
  stop_id: integer().notNull(),
  minutes_from_start: integer().notNull(),
});

export const bus_classes = sqliteTable("bus_classes", {
  id: integer().primaryKey(),
  name: text().notNull(),
  left_seats_per_row: integer().notNull().default(2),
  right_seats_per_row: integer().notNull().default(2),
  back_row_seats: integer().notNull().default(0),
  has_comfort_room: integer({ mode: "boolean" }).notNull().default(false),
});

export const buses = sqliteTable("buses", {
  id: integer().primaryKey(),
  plate_number: text().notNull(),
  bus_class_id: integer().notNull(),
  seat_count: integer().notNull(),
});

export const trip_schedules = sqliteTable("trip_schedules", {
  id: integer().primaryKey(),
  route_id: integer().notNull(),
  bus_id: integer().notNull(),
  departure_time: text().notNull(),
  is_active: integer({ mode: "boolean" }).notNull().default(true),
});

export const trips = sqliteTable("trips", {
  id: integer().primaryKey(),
  trip_schedule_id: integer(),
  route_id: integer().notNull(),
  bus_id: integer().notNull(),
  scheduled_departure_at: text().notNull(),
  scheduled_arrival_at: text().notNull(),
  estimated_departure_at: text(),
  estimated_arrival_at: text(),
  remarks: text(),
  status: text({ enum: TRIP_STATUSES }).notNull().default("scheduled"),
});

export const trip_events = sqliteTable("trip_events", {
  trip_id: integer().notNull(),
  type: text({ enum: ["boarding", "departed", "arrived"] }).notNull(),
  occurred_at: text().notNull(),
});

export const fares = sqliteTable("fares", {
  route_id: integer().notNull(),
  bus_class_id: integer().notNull(),
  from_stop_id: integer().notNull(),
  to_stop_id: integer().notNull(),
  price_centavos: integer().notNull(),
});

export const staff = sqliteTable("staff", {
  id: integer().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  role: text({ enum: ["admin", "agent"] }).notNull(),
  is_active: integer({ mode: "boolean" }).notNull().default(true),
  created_at: text().notNull().default(currentTimestamp),
});

export const bookings = sqliteTable("bookings", {
  id: integer().primaryKey(),
  reference: text().notNull(),
  trip_id: integer().notNull(),
  from_stop_id: integer().notNull(),
  to_stop_id: integer().notNull(),
  contact_name: text().notNull(),
  contact_mobile: text().notNull(),
  contact_email: text().notNull(),
  status: text({ enum: BOOKING_STATUSES }).notNull().default("pending_payment"),
  payment_due_at: text().notNull(),
  paid_at: text(),
  payment_method: text({ enum: PAYMENT_METHODS }),
  created_at: text().notNull().default(currentTimestamp),
});

export const tickets = sqliteTable("tickets", {
  id: integer().primaryKey(),
  booking_id: integer().notNull(),
  trip_id: integer().notNull(),
  seat_number: integer().notNull(),
  passenger_name: text().notNull(),
  passenger_type: text({ enum: PASSENGER_TYPES }).notNull().default("regular"),
  price_centavos: integer().notNull(),
  voided_at: text(),
});
