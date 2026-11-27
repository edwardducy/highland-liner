import {
  BOOKING_REFERENCE_ALPHABET,
  BOOKING_REFERENCE_LENGTH,
  BOOKING_REFERENCE_PREFIX,
} from "#shared/references";

export function generateBookingReference(): string {
  const randomValues = crypto.getRandomValues(new Uint8Array(BOOKING_REFERENCE_LENGTH));
  let code = "";

  for (const value of randomValues) {
    code += BOOKING_REFERENCE_ALPHABET[value % BOOKING_REFERENCE_ALPHABET.length];
  }

  return `${BOOKING_REFERENCE_PREFIX}${code}`;
}
