// FormData values are a string or a File; our forms only have text fields.
export function readText(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

// A meal count: a whole number, zero or more (digits only, so "-1", "1.5" and "" are all refused).
// The limit of 9 digits keeps the value inside the API's 32-bit integers.
export function parseCount(raw: string): number | null {
  const value = raw.trim();
  return /^\d{1,9}$/.test(value) ? Number(value) : null;
}
