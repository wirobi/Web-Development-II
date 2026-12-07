import { useEffect, useRef } from 'react';
import { fieldId } from './Field';
import type { FormErrors } from '../utils/forms';

export function ErrorSummary({ title, errors }: { title: string; errors: FormErrors }) {
  const ref = useRef<HTMLDivElement>(null);
  const items = [
    ...Object.entries(errors.fields).filter(([, message]) => message).map(([name, message]) => ({ name, message })),
    ...(errors.general ? [{ name: null, message: errors.general }] : []),
  ];
  // El foco se mueve al resumen solo cuando cambian los mensajes, para que lo anuncien los lectores de pantalla.
  const signature = items.map((item) => item.message).join('|');

  useEffect(() => {
    if (signature) ref.current?.focus();
  }, [signature]);

  if (items.length === 0) return null;

  const goTo = (name: string) => {
    const target = document.getElementById(fieldId(name));
    if (!target) return;
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  };

  return (
    <div ref={ref} tabIndex={-1} role="alert" className="rounded-lg border border-danger/40 bg-danger-bg px-4 py-3 text-sm text-danger">
      <p className="font-semibold">{title}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {items.map((item) => (
          <li key={item.name ?? 'general'}>
            {item.name && document.getElementById(fieldId(item.name)) ? (
              <a
                href={`#${fieldId(item.name)}`}
                onClick={(event) => {
                  event.preventDefault();
                  goTo(item.name);
                }}
                className="underline underline-offset-2 hover:no-underline"
              >
                {item.message}
              </a>
            ) : (
              item.message
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
