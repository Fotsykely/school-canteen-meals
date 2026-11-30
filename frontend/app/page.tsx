import type { Metadata } from "next";
import { Suspense } from "react";
import { Pencil } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { PageSkeleton } from "@/components/page-skeleton";
import { PeriodFilter } from "@/components/period-filter";
import { listClasses } from "@/lib/api-client/classes";
import { formatPeriod } from "@/lib/format";
import { resolvePeriod } from "@/lib/period";
import { listMealEntries } from "@/lib/api-client/meal-entries";

export const metadata: Metadata = { title: "Classes" };

// The page renders its heading at once; reading the query string and the API happens in a child
// inside <Suspense> (see the README, "Pièges Next.js 16").
export default function ClassesPage(props: PageProps<"/">) {
  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold">Classes</h1>
      <p className="mb-6 text-muted-foreground">Choisissez le mois et l&apos;année, puis la classe dont vous saisissez les repas.</p>
      <Suspense fallback={<PageSkeleton />}>
        <ClassList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function ClassList({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  // The current date is read after the query string: the page is rendered per request anyway.
  const { month, year } = resolvePeriod(await searchParams, new Date());
  const [classes, entries] = await Promise.all([
    listClasses(),
    listMealEntries({year: year, month: month})
  ]);

  return (
    <>
      <PeriodFilter action="/" month={month} year={year} />
      <ul className="grid gap-3">
        {classes.map((schoolClass) => {
          // The entry of this class for the chosen month and year, if there is one: its own id leads to the edit page.
          const existing = entries.find((e) => e.classId === schoolClass.id);
          const action = existing ? "Modifier" : "Saisir";

          return (
            <li
              key={schoolClass.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm"
            >
              <h2 className="font-semibold">{schoolClass.name}</h2>
              <ButtonLink
                href={existing ? `/entries/${existing.id}/edit` : `/entries/new?classId=${schoolClass.id}&month=${month}&year=${year}`}
                aria-label={`${action} les repas de ${schoolClass.name} pour ${formatPeriod(month, year)}`}
              >
                <Pencil aria-hidden className="size-4" />
                {action} · {formatPeriod(month, year)}
              </ButtonLink>
            </li>
          );
        })}
      </ul>
    </>
  );
}
