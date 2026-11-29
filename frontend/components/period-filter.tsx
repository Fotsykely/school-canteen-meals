import Form from "next/form";
import { Button } from "@/components/button";
import { InputField, SelectField } from "@/components/field";
import { MONTH_LABELS } from "@/lib/format";
import { MAX_YEAR, MIN_YEAR } from "@/lib/period";

type PeriodFilterProps = {
  // Page that receives the choice in its query string (?month=5&year=2026).
  action: string;
  year: number;
  // Leave undefined for a year-only filter (the yearly result).
  month?: number;
};

// A GET form: the choice lives in the URL, so it can be shared and survives a reload.
export function PeriodFilter({ action, year, month }: PeriodFilterProps) {
  return (
    <Form action={action} className="mb-6 flex flex-wrap items-end gap-4">
      {month !== undefined && (
        <div className="w-44">
          <SelectField label="Mois" name="month" defaultValue={month}>
            {MONTH_LABELS.map((label, index) => (
              <option key={label} value={index + 1}>
                {label}
              </option>
            ))}
          </SelectField>
        </div>
      )}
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
        Afficher
      </Button>
    </Form>
  );
}
