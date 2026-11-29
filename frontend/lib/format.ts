// Texts shown to users stay in French; identifiers and comments stay in English.

export const MONTH_LABELS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
] as const;

// "Mai 2026". An out-of-range month falls back to its number so a bad value never breaks the page.
export function formatPeriod(month: number, year: number): string {
  return `${MONTH_LABELS[month - 1] ?? month} ${year}`;
}

const numberFormatter = new Intl.NumberFormat("fr-FR");

// 1250000 -> "1 250 000". Intl separates the thousands with a narrow no-break space (U+202F), almost
// invisible in many fonts: a regular no-break space (U+00A0) keeps the groups readable and unbroken.
export function formatCount(value: number): string {
  return numberFormatter.format(value).replace(/\u202f/g, "\u00a0");
}

// 12500 -> "12 500 Ar" (no-break space, so the amount never wraps before "Ar")
export function formatAriary(amount: number): string {
  return `${formatCount(amount)}\u00a0Ar`;
}
