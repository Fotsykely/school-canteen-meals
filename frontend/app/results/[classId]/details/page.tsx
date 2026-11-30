import { SummaryRow } from "@/components/summary-row";
import { listMealEntries } from "@/lib/api-client/meal-entries";
import { MONTH_LABELS } from "@/lib/format";
import { parseRouteId } from "@/lib/route-helpers";
import { GroupByYear, sumCount } from "@/lib/year-meal-entrie";

type ClassDetailsPageProps = PageProps<"/results/[classId]/details">;

export default function ClassDetails(props: ClassDetailsPageProps)
{
    return (
        <>
            <h1 className="mb-6 text-2xl font-semibold">Affichage par année</h1>
            <YearlyResult params={props.params} />
        </>
    );
}

async function YearlyResult({ params }: { params: ClassDetailsPageProps["params"] }) {
  const {classId} = await params;
  const mealEntries = await listMealEntries({classId: parseRouteId(classId)});
  const list = GroupByYear(mealEntries);


    // A class without any entry has no row
    if (list.length === 0) {
        return (
        <p className="rounded-lg border border-dashed border-border-input p-6 text-center text-muted-foreground">
            Aucune saisie pour cette classe.
        </p>
        );
    }

//   const totals = sumCount(classResultEntries);

  return (
    <>
        {
            list.map((entry) => (
                <div className="my-4" key={entry.year}>
                    <h2 className="font-bold">{entry.year}</h2>
                    <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
                        <table className="w-full text-left text-sm">
                            {/* <caption className="sr-only">Repas servis et montant total pour la classe {classResultEntries[0].className}</caption> */}
                            <thead className="border-b border-border bg-background text-muted-foreground">
                                <tr>
                                <th scope="col" className="px-4 py-3 font-semibold">Mois</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">Petits-déjeuners</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">Déjeuners</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">Goûters</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">Goûters du soir</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">Montant total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {entry.entries.map((row) => (
                                <SummaryRow
                                    key={row.month}
                                    label={MONTH_LABELS[row.month - 1]}
                                    counts={row}
                                />
                                ))}
                            </tbody>
                            <tfoot className="border-t-2 border-border bg-primary-subtle font-semibold">
                                <SummaryRow label="Total" counts={sumCount(entry.entries)} />
                            </tfoot>
                        </table>
                    </div> 
                </div>
            ))
        }
    </>
  );
}