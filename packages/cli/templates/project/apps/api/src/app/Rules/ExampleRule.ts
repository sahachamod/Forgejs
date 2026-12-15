/** A small reusable validator - call from a Request's own validation, or compose into an ajv schema. */
export function isStrongPassword(value: string): boolean {
  return value.length >= 8 && /[A-Z]/.test(value) && /[0-9]/.test(value);
}
