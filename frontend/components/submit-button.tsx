"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/button";
import type { ComponentProps } from "react";

type SubmitButtonProps = Pick<ComponentProps<typeof Button>, "variant" | "children" | "name" | "value"> & {
  pendingLabel?: string;
};

// Must sit inside the <form>: useFormStatus reads the state of the closest parent form.
// Disabling it while the request runs prevents a double submission.
// `name` and `value` let one form have several submit buttons the action can tell apart.
export function SubmitButton({ variant, children, name, value, pendingLabel = "Enregistrement…" }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant={variant} name={name} value={value} disabled={pending}>
      {pending ? pendingLabel : children}
    </Button>
  );
}
