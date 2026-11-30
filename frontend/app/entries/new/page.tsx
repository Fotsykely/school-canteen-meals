import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MealEntryForm } from "@/components/meal-entry-form";
import { PageSkeleton } from "@/components/page-skeleton";
import { listClasses } from "@/lib/api-client/classes";
import { formatPeriod } from "@/lib/format";
import { firstValue, parseMonth, parseYear } from "@/lib/period";
import { parseRouteId } from "@/lib/route-helpers";
import { createEntryAction } from "../actions";

export const metadata: Metadata = { title: "Nouvelle saisie" };

type NewEntryPageProps = PageProps<"/entries/new">;

// The class, month and year come from the "Classes" page (?classId=1&month=5&year=2026).
// The page itself renders instantly; the query string and the API are read in a child inside <Suspense>.
export default function NewEntryPage(props: NewEntryPageProps) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Nouvelle saisie</h1>
      <Suspense fallback={<PageSkeleton />}>
        <NewEntryContent searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function NewEntryContent({ searchParams }: { searchParams: NewEntryPageProps["searchParams"] }) {
  const params = await searchParams;
  const classId = parseRouteId(firstValue(params.classId) ?? "");
  const month = parseMonth(firstValue(params.month));
  const year = parseYear(firstValue(params.year));
  if (month === null || year === null) notFound();

  const schoolClass = (await listClasses()).find((candidate) => candidate.id === classId);
  if (!schoolClass) notFound();

  return (
    <>
      <p className="mb-6 rounded-lg border border-border bg-surface p-4 shadow-sm">
        <span className="font-semibold">{schoolClass.name}</span> · {formatPeriod(month, year)}
      </p>
      <MealEntryForm
        action={createEntryAction}
        initialValues={{ breakfastCount: "0", lunchCount: "0", snackCount: "0", eveningSnackCount: "0" }}
        identity={{ classId, month, year }}
        cancelHref="/"
      />
    </>
  );
}
