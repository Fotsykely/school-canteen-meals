"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { ButtonLink } from "@/components/button";
import { FormError, InputField, SelectField } from "@/components/field";
import { SubmitButton } from "@/components/submit-button";
import { MONTH_LABELS } from "@/lib/format";
import { INITIAL_FORM_STATE, type FormState, type FormValues } from "@/lib/form-state";
import { MAX_YEAR, MIN_YEAR } from "@/lib/period";

type DuplicateEntryFormProps = {
  action: (previousState: FormState, formData: FormData) => Promise<FormState>;
  // The period proposed when the form opens.
  initialValues: FormValues;
  cancelHref: string;
};

// Keyed on bfcacheId like MealEntryForm: a new visit gives a fresh form, without an old error message.
export function DuplicateEntryForm(props: DuplicateEntryFormProps) {
  const { bfcacheId } = useRouter();
  return <DuplicateEntryFields key={bfcacheId} {...props} />;
}

function DuplicateEntryFields({ action, initialValues, cancelHref }: DuplicateEntryFormProps) {
  const [state, formAction] = useActionState(action, INITIAL_FORM_STATE);

  const values = state.status === "idle" ? initialValues : state.values;
  const fieldErrors = state.status === "error" ? state.fieldErrors : {};

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {state.status === "error" && state.message && <FormError>{state.message}</FormError>}

      {/* React resets the form after the action, and a <select> would go back to its first value:
          the key rebuilds it with the month that was submitted. */}
      <SelectField key={values.month} label="Mois" name="month" defaultValue={values.month} errors={fieldErrors.month}>
        {MONTH_LABELS.map((label, index) => (
          <option key={label} value={index + 1}>
            {label}
          </option>
        ))}
      </SelectField>
      <InputField
        label="Année"
        name="year"
        type="number"
        min={MIN_YEAR}
        max={MAX_YEAR}
        step={1}
        inputMode="numeric"
        defaultValue={values.year}
        errors={fieldErrors.year}
      />

      <div className="flex flex-wrap gap-3">
        <SubmitButton pendingLabel="Duplication…">Dupliquer</SubmitButton>
        <ButtonLink href={cancelHref} variant="secondary">
          Annuler
        </ButtonLink>
      </div>
    </form>
  );
}
