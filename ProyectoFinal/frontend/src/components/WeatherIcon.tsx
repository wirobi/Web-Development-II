import type { Key } from '../i18n';

type Kind = 'clear' | 'cloud' | 'rain' | 'snow' | 'storm';

export function weatherKind(code: number): { kind: Kind; label: Key } {
  if (code <= 1) return { kind: 'clear', label: 'weather.clear' };
  if (code <= 48) return { kind: 'cloud', label: 'weather.cloud' };
  if (code <= 67 || (code >= 80 && code <= 82)) return { kind: 'rain', label: 'weather.rain' };
  if (code <= 77 || (code >= 85 && code <= 86)) return { kind: 'snow', label: 'weather.snow' };
  return { kind: 'storm', label: 'weather.storm' };
}

const cloudPath = 'M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9.5a4.25 4.25 0 0 1-.5 8.5Z';

export function WeatherIcon({ kind, className = 'size-12' }: { kind: Kind; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {kind === 'clear' && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
      {kind !== 'clear' && <path d={cloudPath} />}
      {kind === 'rain' && <path d="M8 20l1-2M12 20l1-2M16 20l1-2" />}
      {kind === 'snow' && <path d="M9 20h.01M13 21h.01M17 20h.01" strokeWidth="2.4" />}
      {kind === 'storm' && <path d="m12 14-2 4h3l-1 3" />}
    </svg>
  );
}
