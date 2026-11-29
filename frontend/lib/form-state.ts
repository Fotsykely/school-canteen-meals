import type { FieldErrors } from "./api-client/types";

// What the submitted fields contained, used to refill the form after an error.
export type FormValues = Record<string, string>;

// Result of a form Server Action, read by the form through useActionState.
// "idle" is the initial state; "error" redisplays the form with messages under the fields;
// "conflict" means the entry already exists and the user must confirm the replacement.
// A success redirects, so it has no state.
export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string | null; fieldErrors: FieldErrors; values: FormValues }
  | { status: "conflict"; message: string; values: FormValues };

export const INITIAL_FORM_STATE: FormState = { status: "idle" };
