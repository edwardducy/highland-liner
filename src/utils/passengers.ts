import type { PassengerType } from "#shared/schemas";

export const PASSENGER_TYPE_LABELS: Record<PassengerType, string> = {
  regular: "Regular",
  student: "Student",
  senior: "Senior citizen",
  pwd: "PWD",
};

export const DISCOUNT_ID_HINTS: Record<Exclude<PassengerType, "regular">, string> = {
  student: "Show a valid school ID when boarding.",
  senior: "Show a senior citizen ID or OSCA ID when boarding.",
  pwd: "Show a PWD ID when boarding.",
};
