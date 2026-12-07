import { ApiError, errorMessage } from '../api/client';

export interface FormErrors {
  fields: Record<string, string>;
  general: string | null;
}

export function toFormErrors(error: unknown): FormErrors {
  if (error instanceof ApiError && error.details) {
    const fields: Record<string, string> = {};
    for (const [field, messages] of Object.entries(error.details)) fields[field] = messages[0] ?? '';
    return { fields, general: null };
  }
  return { fields: {}, general: errorMessage(error) };
}

export const EMPTY_ERRORS: FormErrors = { fields: {}, general: null };
