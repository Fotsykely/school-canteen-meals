import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { getMealEntry } from "@/lib/api-client/meal-entries";
import { formatCount, formatPeriod } from "@/lib/format";
import { nextPeriod } from "@/lib/period";
import { orNotFound, parseRouteId } from "@/lib/route-helpers";
import { DuplicateEntryForm } from "../../_components/duplicate-entry-form";
import { duplicateEntryAction } from "../../actions";

export const metadata: Metadata = { title: "Dupliquer la saisie" };

type DuplicateEntryPageProps = PageProps<"/entries/[entryId]/duplicate">;

// Same shape as the edit page: static heading, then `params` and the API inside <Suspense>.
export default function DuplicateEntryPage(props: DuplicateEntryPageProps) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Dupliquer la saisie</h1>
      <Suspense fallback={<PageSkeleton />}>
        <DuplicateEntryContent params={props.params} />
      </Suspense>
    </>
  );
}

async function DuplicateEntryContent({ params }: { params: DuplicateEntryPageProps["params"] }) {
  const { entryId } = await params;
  const entry = await orNotFound(getMealEntry(parseRouteId(entryId)));
  const proposed = nextPeriod(entry.month, entry.year);

  return (
    <>
      <div className="mb-6 rounded-lg border border-border bg-surface p-4 shadow-sm">
        <p>
          <span className="font-semibold">{entry.className}</span> · {formatPeriod(entry.month, entry.year)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Petits-déjeuners : {formatCount(entry.breakfastCount)} · Déjeuners : {formatCount(entry.lunchCount)} ·
          Goûters : {formatCount(entry.snackCount)} · Goûters du soir : {formatCount(entry.eveningSnackCount)}
        </p>
      </div>
      <p className="mb-4 text-muted-foreground">Ces nombres seront copiés vers la période choisie.</p>
      <DuplicateEntryForm
        action={duplicateEntryAction.bind(null, entry.id)}
        initialValues={{ month: String(proposed.month), year: String(proposed.year) }}
        cancelHref="/entries"
      />
    </>
  );
}
