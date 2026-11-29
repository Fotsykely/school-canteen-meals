import type { Metadata } from "next";
import { Suspense } from "react";
import { Pencil, Plus } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { ConfirmDelete } from "@/components/confirm-delete";
import { PageSkeleton } from "@/components/page-skeleton";
import { listMealEntries } from "@/lib/api-client/meal-entries";
import { formatCount, formatPeriod } from "@/lib/format";
import { deleteEntryAction } from "./actions";

export const metadata: Metadata = { title: "Saisies" };

export default function EntriesPage() {
  return (
    <>
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Saisies</h1>
        <ButtonLink href="/">
          <Plus aria-hidden className="size-4" />
          Nouvelle saisie
        </ButtonLink>
      </header>
      <Suspense fallback={<PageSkeleton />}>
        <EntryTable />
      </Suspense>
    </>
  );
}

async function EntryTable() {
  const entries = await listMealEntries();

  if (entries.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border-input p-6 text-center text-muted-foreground">
        Aucune saisie pour le moment. Choisissez une classe dans « Classes » pour saisir les premiers repas.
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
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <ButtonLink href={`/entries/${entry.id}/edit`} variant="secondary" aria-label={`Modifier ${label}`}>
                      <Pencil aria-hidden className="size-4" />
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
