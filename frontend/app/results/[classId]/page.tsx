import { listMealEntries } from "@/lib/api-client/meal-entries";
import { YearClassTotal } from "@/lib/api-client/types";
import { parseRouteId } from "@/lib/route-helpers";
import { sumCount, totalByYear } from "@/lib/year-meal-entrie";
import { formatCount, formatAriary } from "@/lib/format";

type ResultsClassPageProps = PageProps<"/results/[classId]">;

export default function ResultsPageByClass(props: ResultsClassPageProps)
{
    return (
        <>
            <h1 className="mb-6 text-2xl font-semibold">Affichage par salle</h1>
            <YearlyResult params={props.params} />
        </>
    );
}

async function YearlyResult({ params }: { params: ResultsClassPageProps["params"] }) {
  const {classId} = await params;
  const mealEntries = await listMealEntries();
  const classResultEntries = totalByYear(mealEntries, parseRouteId(classId));

  // A class without any entry has no row: classResultEntries[0] would be undefined below.
  if (classResultEntries.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border-input p-6 text-center text-muted-foreground">
        Aucune saisie pour cette classe.
      </p>
    );
  }

  const totals = sumCount(classResultEntries);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Repas servis et montant total pour la classe {classResultEntries[0].className}</caption>
          <thead className="border-b border-border bg-background text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Année</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Petits-déjeuners</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Déjeuners</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Goûters</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Montant total</th>
            </tr>
          </thead>
          <tbody>
            {classResultEntries.map((row) => (
              <SummaryRow key={row.year} row={row} label={`${row.year}`}/>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-border bg-primary-subtle font-semibold">
            <SummaryRow row={totals} label="Total"/>
          </tfoot>
        </table>
      </div> 
    </>
  );
}

function SummaryRow({ label, row }: { label: string | undefined,row:  YearClassTotal }) {
  return (
    <tr className="border-b border-border last:border-b-0">
        <th scope="row" className="px-4 py-3 font-semibold">{label}</th>
        <td className="px-4 py-3 text-right">{formatCount(row.breakfastCount)}</td>
        <td className="px-4 py-3 text-right">{formatCount(row.lunchCount)}</td>
        <td className="px-4 py-3 text-right">{formatCount(row.snackCount)}</td>
        <td className="px-4 py-3 text-right">{formatAriary((row.breakfastCount*800) + (row.lunchCount*2500) + (row.snackCount*500))}</td>
    </tr>
  );
}