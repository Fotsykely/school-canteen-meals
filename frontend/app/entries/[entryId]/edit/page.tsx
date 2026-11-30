import type { Metadata } from "next";
import { Suspense } from "react";
import { MealEntryForm } from "@/components/meal-entry-form";
import { PageSkeleton } from "@/components/page-skeleton";
import { getMealEntry } from "@/lib/api-client/meal-entries";
import { formatPeriod } from "@/lib/format";
import { orNotFound, parseRouteId } from "@/lib/route-helpers";
import { updateEntryAction } from "../../actions";

export const metadata: Metadata = { title: "Modifier la saisie" };

type EditEntryPageProps = PageProps<"/entries/[entryId]/edit">;

// The page itself renders instantly (static heading). Reading `params` and calling the API happen in a
// child inside its own <Suspense>: with Cache Components, a boundary above the shared layout (the root
// loading.tsx) does not give an instant fallback on a client navigation to this route.
export default function EditEntryPage(props: EditEntryPageProps) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Modifier la saisie</h1>
      <Suspense fallback={<PageSkeleton />}>
        <EditEntryContent params={props.params} />
      </Suspense>
    </>
  );
}

async function EditEntryContent({ params }: { params: EditEntryPageProps["params"] }) {
  const { entryId } = await params;
  const entry = await orNotFound(getMealEntry(parseRouteId(entryId)));

  return (
    <>
      <p className="mb-6 rounded-lg border border-border bg-surface p-4 shadow-sm">
        <span className="font-semibold">{entry.className}</span> · {formatPeriod(entry.month, entry.year)}
      </p>
      <MealEntryForm
        action={updateEntryAction.bind(null, entry.id)}
        initialValues={{
          breakfastCount: String(entry.breakfastCount),
          lunchCount: String(entry.lunchCount),
          snackCount: String(entry.snackCount),
          eveningSnackCount: String(entry.eveningSnackCount),
        }}
        cancelHref="/entries"
      />
    </>
  );
}
