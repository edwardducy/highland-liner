const REFERENCE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const REFERENCE_LENGTH = 5;

export function generateBookingReference(): string {
  const randomValues = crypto.getRandomValues(new Uint8Array(REFERENCE_LENGTH));
  let code = "";

  for (const value of randomValues) {
    code += REFERENCE_ALPHABET[value % REFERENCE_ALPHABET.length];
  }

  return `SHT-${code}`;
}
