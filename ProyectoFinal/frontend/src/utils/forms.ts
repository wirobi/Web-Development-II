import { ApiError, errorMessage } from '../api/client';
import type { Key } from '../i18n';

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

export interface AccountForm {
  name: string;
  email: string;
  password: string;
}

export function validateAccount(form: AccountForm, t: (key: Key) => string): Record<string, string> {
  const fields: Record<string, string> = {};
  if (form.name.trim().length < 2) fields['name'] = t('val.name_min');
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) fields['email'] = t('val.email');
  if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
    fields['password'] = t('val.password');
  }
  return fields;
}
