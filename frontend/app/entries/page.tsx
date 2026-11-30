import type { Metadata } from "next";
import { Suspense } from "react";
import { Copy, Pencil, Plus } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { ConfirmDelete } from "@/components/confirm-delete";
import { PageSkeleton } from "@/components/page-skeleton";
import { listMealEntries } from "@/lib/api-client/meal-entries";
import { formatCount, formatPeriod } from "@/lib/format";
import { deleteEntryAction } from "./actions";
import { MealEntryFilter } from "./_components/meal-entry-filter";
import { firstValue, parseClassId, parseMonth, parseYear } from "@/lib/period";

export const metadata: Metadata = { title: "Saisies" };

type EntriesPageProps = PageProps<"/entries">;

// The filter chosen in the address (?classId=1&year=2026&month=11). A value that is missing or invalid
// is left out (undefined), so the list is simply not filtered on it.
type EntryFilter = { classId?: number; month?: number; year?: number };

export default async function EntriesPage(props: EntriesPageProps) {
    const params = await props.searchParams;
    const filter: EntryFilter = {
      classId: parseClassId(firstValue(params.classId)) ?? undefined,
      month: parseMonth(firstValue(params.month)) ?? undefined,
      year: parseYear(firstValue(params.year)) ?? undefined,
    };

    return (
    <>
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Saisies</h1>
        <ButtonLink href="/">
          <Plus aria-hidden className="size-4" />
          Nouvelle saisie
        </ButtonLink>
      </header>
      <MealEntryFilter action="/entries" {...filter} />
      <Suspense fallback={<PageSkeleton />}>
        <EntryTable filter={filter} />
      </Suspense>
    </>
  );
}

async function EntryTable({ filter }: { filter: EntryFilter }) {
  const entries = await listMealEntries(filter);

  if (entries.length === 0) {
    // With a filter, "nothing yet" would be misleading: the entries may exist, just not for this choice.
    const filtered = Object.values(filter).some((value) => value !== undefined);

    return (
      <p className="rounded-lg border border-dashed border-border-input p-6 text-center text-muted-foreground">
        {filtered
          ? "Aucune saisie ne correspond à ce filtre."
          : "Aucune saisie pour le moment. Choisissez une classe dans « Classes » pour saisir les premiers repas."}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Repas servis par classe et par mois</caption>
        <thead className="border-b border-border bg-background text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Classe</th>
            <th scope="col" className="px-4 py-3 font-semibold">Période</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Petits-déjeuners</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Déjeuners</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Goûters</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Goûters du soir</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const label = `${entry.className}, ${formatPeriod(entry.month, entry.year)}`;
            return (
              <tr key={entry.id} className="border-b border-border last:border-b-0">
                <th scope="row" className="px-4 py-3 font-semibold">{entry.className}</th>
                <td className="px-4 py-3">{formatPeriod(entry.month, entry.year)}</td>
                <td className="px-4 py-3 text-right">{formatCount(entry.breakfastCount)}</td>
                <td className="px-4 py-3 text-right">{formatCount(entry.lunchCount)}</td>
                <td className="px-4 py-3 text-right">{formatCount(entry.snackCount)}</td>
                <td className="px-4 py-3 text-right">{formatCount(entry.eveningSnackCount)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <ButtonLink href={`/entries/${entry.id}/edit`} variant="secondary" aria-label={`Modifier ${label}`}>
                      <Pencil aria-hidden className="size-4" />
                    </ButtonLink>
                    <ButtonLink
                      href={`/entries/${entry.id}/duplicate`}
                      variant="secondary"
                      aria-label={`Dupliquer ${label}`}
                      title="Dupliquer"
                    >
                      <Copy aria-hidden className="size-4" />
                    </ButtonLink>
                    <ConfirmDelete
                      iconOnly
                      triggerLabel={`Supprimer ${label}`}
                      title="Supprimer cette saisie ?"
                      description={`La saisie de ${label} sera supprimée définitivement.`}
                      confirmLabel="Supprimer"
                      action={deleteEntryAction.bind(null, entry.id)}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
