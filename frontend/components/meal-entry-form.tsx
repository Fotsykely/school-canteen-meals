"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { ButtonLink } from "@/components/button";
import { FormError, InputField } from "@/components/field";
import { SubmitButton } from "@/components/submit-button";
import { INITIAL_FORM_STATE, type FormState, type FormValues } from "@/lib/form-state";

type MealEntryFormProps = {
  action: (previousState: FormState, formData: FormData) => Promise<FormState>;
  initialValues: FormValues;
  // Class, month and year of a new entry, sent along as hidden fields. Absent when editing.
  identity?: { classId: number; month: number; year: number };
  cancelHref: string;
};

// Shared by the "new entry" and "edit entry" pages: the four meal counts.
// With Cache Components, Next.js keeps visited pages alive (hidden) to preserve their state. Here a stale
// "an entry already exists" message or old numbers would be wrong on a new visit, so the form is keyed on
// bfcacheId: a click on a link gives a fresh form, while back/forward still restores the draft.
export function MealEntryForm(props: MealEntryFormProps) {
  const { bfcacheId } = useRouter();
  return <MealEntryFields key={bfcacheId} {...props} />;
}

// When the entry already exists (state "conflict"), the form asks before replacing it:
// the "Remplacer" button submits the same fields again with replace=true.
function MealEntryFields({ action, initialValues, identity, cancelHref }: MealEntryFormProps) {
  const [state, formAction] = useActionState(action, INITIAL_FORM_STATE);

  const values = state.status === "idle" ? initialValues : state.values;
  const fieldErrors = state.status === "error" ? state.fieldErrors : {};
  // Class, month and year are hidden fields: their messages are shown at the top of the form.
  const identityErrors = [...(fieldErrors.classId ?? []), ...(fieldErrors.month ?? []), ...(fieldErrors.year ?? [])];

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {identity && (
        <>
          <input type="hidden" name="classId" value={identity.classId} />
          <input type="hidden" name="month" value={identity.month} />
          <input type="hidden" name="year" value={identity.year} />
        </>
      )}

      {state.status === "error" && state.message && <FormError>{state.message}</FormError>}
      {identityErrors.map((message) => (
        <FormError key={message}>{message}</FormError>
      ))}

      {state.status === "conflict" && (
        <div role="alert" className="rounded-lg border border-destructive bg-surface p-4 shadow-sm">
          <p className="font-semibold">{state.message}</p>
          <p className="mt-1 text-muted-foreground">Voulez-vous la remplacer par les nombres saisis ci-dessous ?</p>
        </div>
      )}

      <InputField
        label="Petits-déjeuners"
        name="breakfastCount"
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        defaultValue={values.breakfastCount}
        errors={fieldErrors.breakfastCount}
      />
      <InputField
        label="Déjeuners"
        name="lunchCount"
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        defaultValue={values.lunchCount}
        errors={fieldErrors.lunchCount}
      />
      <InputField
        label="Goûters"
        name="snackCount"
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        defaultValue={values.snackCount}
        errors={fieldErrors.snackCount}
      />
      <InputField
        label="Goûters du soir"
        name="eveningSnackCount"
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        defaultValue={values.eveningSnackCount}
        errors={fieldErrors.eveningSnackCount}
      />

      <div className="flex flex-wrap gap-3">
        {state.status === "conflict" ? (
          <SubmitButton variant="destructive" name="replace" value="true" pendingLabel="Remplacement…">
            Remplacer la saisie existante
          </SubmitButton>
        ) : (
          <SubmitButton>Enregistrer</SubmitButton>
        )}
        <ButtonLink href={cancelHref} variant="secondary">
          Annuler
        </ButtonLink>
      </div>
    </form>
  );
}
