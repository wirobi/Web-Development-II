import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { useI18n } from '../i18n/useI18n';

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

type PasswordFieldProps = Omit<TextFieldProps, 'type'>;

export function PasswordField({ label, error, hint, name, ...input }: PasswordFieldProps) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  return (
    <FieldWrapper label={label} name={name} error={error} {...(hint && { hint })}>
      {({ id, describedBy, className }) => (
        <div className="relative">
          <input
            id={id}
            name={name}
            type={visible ? 'text' : 'password'}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={`${className} pr-12`}
            {...input}
          />
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-pressed={visible}
            aria-label={visible ? t('field.hide_password') : t('field.show_password')}
            title={visible ? t('field.hide_password') : t('field.show_password')}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-ink-soft transition-colors hover:text-brand"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {visible ? (
                <>
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="m2 2 20 20" />
                </>
              ) : (
                <>
                  <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        </div>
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
