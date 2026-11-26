const REFERENCE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const REFERENCE_LENGTH = 5;

export function generateBookingReference(): string {
  const randomValues = crypto.getRandomValues(new Uint8Array(REFERENCE_LENGTH));
  const code = Array.from(randomValues, (value) => REFERENCE_ALPHABET[value % REFERENCE_ALPHABET.length]).join("");
  return `SHT-${code}`;
}
