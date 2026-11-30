import type { MealEntry, YearClassTotal } from './api-client/types';

export function totalByYear(listMealEntries: MealEntry[], classId: number):YearClassTotal[]
{
    const totals = new Map<string, YearClassTotal>(); 

    for(const mealEntry of listMealEntries)
    {
        const key = `${mealEntry.year}-${mealEntry.classId}`;
        const total = totals.get(key) ?? {
            year: mealEntry.year,
            classId: mealEntry.classId,
            className: mealEntry.className,
            breakfastCount: 0,
            lunchCount: 0,
            snackCount: 0,
            eveningSnackCount: 0,
        } ;

        total.breakfastCount += mealEntry.breakfastCount;
        total.lunchCount += mealEntry.lunchCount;
        total.snackCount += mealEntry.snackCount;
        total.eveningSnackCount += mealEntry.eveningSnackCount;

        totals.set(key, total);
    }

    return [...totals.values()].filter((c) => c.classId === classId).sort((a,b) => a.year - b.year);
}

export function sumCount(row: YearClassTotal[]):YearClassTotal
{
    return row.reduce((sum, r) => ({
            year: r.year,
            classId: r.classId,
            className: r.className,
            breakfastCount: sum.breakfastCount + r.breakfastCount,
            lunchCount: sum.lunchCount + r.lunchCount,
            snackCount: sum.snackCount + r.snackCount,
            eveningSnackCount: sum.eveningSnackCount + r.eveningSnackCount,
        }),
        {
            year: 0,
            classId: 0,
            className: "",
            breakfastCount: 0,
            lunchCount: 0,
            snackCount: 0,
            eveningSnackCount: 0,
        },
    );
}

type YearEntries = { year: number, entries: MealEntry[]}
export function GroupByYear(entries: MealEntry[]):YearEntries[]
{
    const ByYear = new Map<number, MealEntry[]>();

    for (const entry of entries)
    {
        const group = ByYear.get(entry.year) ?? [];
        group.push(entry);
        ByYear.set(entry.year,group);
    }

    return [...ByYear.entries()].map(([year, entries]) => ({year, entries}));
}

type ClassCount = { classId: number, count: number }
export function CountByClass(entries: MealEntry[]): ClassCount[]
{
    const Counts = new Map <number, number>();

    for(const entry of entries)
    {
        const count = Counts.get(entry.classId) ?? 0
        
        Counts.set(entry.classId, (count + 1));
    }

    return [...Counts.entries()].map(([classId, count]) => ({classId, count}));
}

// Même boucle que CountByClass, avec une différence : 
// au lieu d'ajouter 1 à chaque saisie, on ajoute le nombre de déjeuners de la saisie au total de sa classe.
export function lunchesByClass(entries: MealEntry[]):ClassCount[]
{
    const counts = new Map <number, number>();

    for(const entry of entries)
    {
        const current = counts.get(entry.classId) ?? 0;

        counts.set(entry.classId, current + entry.lunchCount);
    }

    return [...counts.entries()].map(([classId, count]) => ({classId, count}));
}