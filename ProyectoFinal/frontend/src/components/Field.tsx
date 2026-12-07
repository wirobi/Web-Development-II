import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

export const fieldId = (name: string) => `campo-${name}`;

const CONTROL =
  'min-h-11 w-full rounded-lg border bg-surface px-3 text-ink placeholder:text-ink-soft/70 disabled:opacity-60';

interface WrapperProps {
  label: string;
  name?: string | undefined;
  error?: string | undefined;
  hint?: string;
  children: (ids: { id: string; describedBy: string | undefined; className: string }) => ReactNode;
}

function FieldWrapper({ label, name, error, hint, children }: WrapperProps) {
  const generated = useId();
  const id = name ? fieldId(name) : generated;
  const messageId = `${id}-msg`;
  const message = error ?? hint;
  const border = error ? 'border-danger' : 'border-line-input';
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {children({ id, describedBy: message ? messageId : undefined, className: `${CONTROL} ${border}` })}
      {message && (
        <p id={messageId} className={`text-sm ${error ? 'text-danger' : 'text-ink-soft'}`}>
          {message}
        </p>
      )}
    </div>
  );
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | undefined;
  hint?: string;
}

export function TextField({ label, error, hint, name, ...input }: TextFieldProps) {
  return (
    <FieldWrapper label={label} name={name} error={error} {...(hint && { hint })}>
      {({ id, describedBy, className }) => (
        <input id={id} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy} className={className} {...input} />
      )}
    </FieldWrapper>
  );
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string | undefined;
  hint?: string;
}

export function TextAreaField({ label, error, hint, name, ...input }: TextAreaFieldProps) {
  return (
    <FieldWrapper label={label} name={name} error={error} {...(hint && { hint })}>
      {({ id, describedBy, className }) => (
        <textarea
          id={id}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${className} py-2`}
          rows={5}
          {...input}
        />
      )}
    </FieldWrapper>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string | undefined;
}

export function SelectField({ label, error, children, name, ...input }: SelectFieldProps) {
  return (
    <FieldWrapper label={label} name={name} error={error}>
      {({ id, describedBy, className }) => (
        <select id={id} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy} className={className} {...input}>
          {children}
        </select>
      )}
    </FieldWrapper>
  );
}
