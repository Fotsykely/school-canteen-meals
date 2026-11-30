import { listMealEntries } from "@/lib/api-client/meal-entries";
import { parseRouteId } from '../../../../lib/route-helpers';
import { MealEntry } from "@/lib/api-client/types";
import { SummaryRow } from "@/components/summary-row";
import { MONTH_LABELS } from "@/lib/format";
import { sumCount } from "@/lib/year-meal-entrie";

type AnnualClassResultsPageProps = PageProps<"/results/[classId]/[year]">;

export default async function AnnualClassResultsPage(props: AnnualClassResultsPageProps)
{
    const { classId, year } = await props.params;
    const entries = await listMealEntries({classId: parseRouteId(classId), year: Number(year)});
    
    // A class without any entry has no row
    if (entries.length === 0) {
        return (
        <p className="rounded-lg border border-dashed border-border-input p-6 text-center text-muted-foreground">
            Aucune saisie pour cette classe.
        </p>
        );
    }

    return (
        <>
            <h1 className="mb-2 text-2xl font-semibold">Résultat de la classe {entries[0].className} 
                durant l&apos;année {entries[0].year}</h1>
            <MonthlyResult entries={entries} />
        </>
    );
}

export function MonthlyResult({entries}: {entries: MealEntry[]})
{
    return(
        <>
            <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
                <table className="w-full text-left text-sm">
                <caption className="sr-only">Repas servis et montant total pour la classe {entries[0].className} 
                    pendant l&apos;année {entries[0].year}</caption>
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
                    {entries.map((row) => (
                    <SummaryRow
                        key={row.month}
                        label={MONTH_LABELS[row.month - 1]}
                        counts={row}
                    />
                    ))}
                </tbody>
                <tfoot className="border-t-2 border-border bg-primary-subtle font-semibold">
                    <SummaryRow label="Total" counts={sumCount(entries)} />
                </tfoot>
                </table>
            </div> 
        </>
    );
}