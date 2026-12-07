import { getLang, t } from '../i18n';

export class ApiError extends Error {
  readonly status: number;
  readonly details: Record<string, string[]> | undefined;

  constructor(status: number, message: string, details?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

// Layout escucha este evento para cerrar la sesión local sin acoplar el cliente HTTP a React.
export const SESSION_EXPIRED_EVENT = 'gn:session-expired';

interface ErrorBody {
  error?: { message?: string; details?: Record<string, string[]> };
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  let response: Response;
  try {
    const init: RequestInit = {
      method: options.method ?? 'GET',
      credentials: 'same-origin',
      headers: { 'Accept-Language': getLang(), ...(options.body !== undefined && { 'Content-Type': 'application/json' }) },
    };
    if (options.body !== undefined) init.body = JSON.stringify(options.body);
    if (options.signal) init.signal = options.signal;
    response = await fetch(`/api${path}`, init);
  } catch (error) {
    // Se conserva la cancelación para que el consumidor pueda distinguirla de una caída de red.
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, t('err.connect'));
  }

  // El estado 204 se resuelve antes de parsear porque su cuerpo está vacío.
  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const body = (data ?? {}) as ErrorBody;
    if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    throw new ApiError(response.status, body.error?.message ?? t('err.unexpected'), body.error?.details);
  }
  // Una respuesta 200 que no es JSON (por ejemplo, el HTML de un despliegue mal configurado) no debe llegar a la vista.
  if (data === null) throw new ApiError(response.status, t('err.unexpected'));
  return data as T;
}

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : t('err.unexpected');
