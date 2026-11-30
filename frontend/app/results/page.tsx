import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { PeriodFilter } from "@/components/period-filter";
import { getMealSummary } from "@/lib/api-client/meal-entries";
import type { MealSummaryRow } from "@/lib/api-client/types";
import { formatAriary, formatCount } from "@/lib/format";
import { resolveYear } from "@/lib/period";
import { ButtonLink } from '../../components/button';

export const metadata: Metadata = { title: "Résultat" };

type ResultsPageProps = PageProps<"/results">;

export default function ResultsPage(props: ResultsPageProps) {
  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold">Résultat</h1>
      <p className="mb-6 text-muted-foreground">Repas servis et montant total en Ariary, par classe, pour l&apos;année choisie.</p>
      <Suspense fallback={<PageSkeleton />}>
        <YearlyResult searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function YearlyResult({ searchParams }: { searchParams: ResultsPageProps["searchParams"] }) {
  // The current date is read after the query string: the page is rendered per request anyway.
  const year = resolveYear(await searchParams, new Date());
  const summary = await getMealSummary(year);

  return (
    <>
      <PeriodFilter action="/results" year={year} />
      <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Repas servis et montant total par classe en {year}</caption>
          <thead className="border-b border-border bg-background text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Classe</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Petits-déjeuners</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Déjeuners</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Goûters</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Goûters du soir</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Montant total</th>
            </tr>
          </thead>
          <tbody>
            {summary.rows.map((row) => (
              <SummaryRow key={row.classId} row={row} />
            ))}
          </tbody>
          <tfoot className="border-t-2 border-border bg-primary-subtle font-semibold">
            <SummaryRow row={summary.totals} />
          </tfoot>
        </table>
      </div>
    </>
  );
}

function SummaryRow({ row }: { row: MealSummaryRow }) {
  return (
    <tr className="border-b border-border last:border-b-0">
        <th scope="row" className="px-4 py-3 font-semibold">{row.className}</th>
        <td className="px-4 py-3 text-right">{formatCount(row.breakfastCount)}</td>
        <td className="px-4 py-3 text-right">{formatCount(row.lunchCount)}</td>
        <td className="px-4 py-3 text-right">{formatCount(row.snackCount)}</td>
        <td className="px-4 py-3 text-right">{formatCount(row.eveningSnackCount)}</td>
        <td className="px-4 py-3 text-right">
            <ButtonLink href={"/results/" + row.classId} className="min-w-[200px]">
                {formatAriary(row.totalAmount)}
            </ButtonLink>
        </td>
    </tr>
  );
}
