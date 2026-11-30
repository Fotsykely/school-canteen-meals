import type { ReactNode } from "react";
import type { MealCounts } from "@/lib/api-client/types";
import { formatAriary, formatCount } from "@/lib/format";
import { mealAmount } from "@/lib/meal-amount";

type SummaryRowProps = {
  // First cell: a text, or a <Link> when the row leads to a detail page.
  label: ReactNode;
  // Any object with the four counts works (a YearClassTotal, a MealEntry, a sum...).
  counts: MealCounts;
};

// One row of a results table: the four counts and the amount in Ariary they make.
// It renders only what it receives and knows nothing about the page that uses it, so the same row
// serves every results table, in a <tbody> or in the <tfoot> for the totals.
export function SummaryRow({ label, counts }: SummaryRowProps) {
  return (
    <tr className="border-b border-border last:border-b-0">
      <th scope="row" className="px-4 py-3 font-semibold">{label}</th>
      <td className="px-4 py-3 text-right">{formatCount(counts.breakfastCount)}</td>
      <td className="px-4 py-3 text-right">{formatCount(counts.lunchCount)}</td>
      <td className="px-4 py-3 text-right">{formatCount(counts.snackCount)}</td>
      <td className="px-4 py-3 text-right">{formatCount(counts.eveningSnackCount)}</td>
      <td className="px-4 py-3 text-right">{formatAriary(mealAmount(counts))}</td>
    </tr>
  );
}
