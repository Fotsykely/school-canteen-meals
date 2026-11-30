import Form from "next/form";
import { Button, ButtonLink } from "@/components/button";
import { InputField, SelectField } from "@/components/field";
import { MONTH_LABELS } from "@/lib/format";
import { MAX_YEAR, MIN_YEAR } from "@/lib/period";

type  MealEntryFilterProps = { action: string, classId?:number, year?: number, month?: number, }

export function MealEntryFilter({action, classId, year, month}: MealEntryFilterProps)
{
    // A filter is active as soon as one of the three values is set: only then is there something to reset.
    const filtered = classId !== undefined || month !== undefined || year !== undefined;

    return (
        <>
            {/* The fields are uncontrolled: React ignores a new defaultValue on a field already on screen.
                The key changes with the filter, so the form is rebuilt (and refilled, or emptied by the reset). */}
            <Form
                key={`${classId ?? ""}-${month ?? ""}-${year ?? ""}`}
                action={action}
                className="mb-6 flex flex-wrap items-end gap-4"
            >
                <div className="w-44">
                    <InputField 
                        label="Classe" name="classId"
                        defaultValue={classId}
                        type="number" inputMode="numeric"
                        min={1} step={1}
                    />
                </div>
                <div className="w-44">
                    <SelectField label="Mois" name="month" defaultValue={month}>
                        <option key={'aucun'} value={''}>
                            {"aucun"}
                        </option>
                        {MONTH_LABELS.map((label, index) => (
                        <option key={label} value={index + 1}>
                            {label}
                        </option>
                        ))}
                    </SelectField>
                </div>
                <div className="w-32">
                    <InputField
                    label="Année"
                    name="year"
                    type="number"
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    step={1}
                    inputMode="numeric"
                    defaultValue={year}
                    />
                </div>
                <Button type="submit" variant="secondary">
                    Filtrer
                </Button>
                {filtered && (
                    // The page without any query string: no filter at all.
                    <ButtonLink href={action} variant="secondary">
                        Réinitialiser
                    </ButtonLink>
                )}
            </Form>
        </>
    );
}