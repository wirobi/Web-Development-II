import type { ErrorRequestHandler } from 'express';
import { DatabaseError } from 'pg';
import { langOf, translate } from '../i18n/messages.js';
import { HttpError } from '../utils/httpError.js';

interface ErrorBody {
  message: string;
  details?: Record<string, string[]>;
}

const hasType = (err: unknown): err is { type: string } =>
  typeof err === 'object' && err !== null && 'type' in err && typeof err.type === 'string';

// Traduce códigos SQLSTATE de PostgreSQL a errores HTTP sin exponer el detalle interno.
const fromDatabase = (err: DatabaseError): HttpError | null => {
  switch (err.code) {
    case '23505':
      return new HttpError(409, 'Ya existe un registro con esos datos');
    case '23503':
    case '23001':
      return new HttpError(409, 'La operación choca con registros relacionados');
    case '23514':
    case '23502':
    case '22P02':
    case '22003':
    case '22001':
      return new HttpError(400, 'Los datos enviados no son válidos');
    default:
      return null;
  }
};

const normalize = (err: unknown): HttpError | null => {
  if (err instanceof HttpError) return err;
  if (err instanceof DatabaseError) return fromDatabase(err);
  if (hasType(err)) {
    if (err.type === 'entity.parse.failed') return new HttpError(400, 'El JSON enviado está mal formado');
    if (err.type === 'entity.too.large') return new HttpError(413, 'La petición es demasiado grande');
  }
  return null;
};

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, next) => {
  // Con la respuesta ya iniciada solo se puede delegar en el manejador por defecto de Express.
  if (res.headersSent) {
    next(err);
    return;
  }

  const lang = langOf(req);
  const known = normalize(err);
  if (!known) {
    console.error('Error inesperado:', err);
    res.status(500).json({ error: { message: translate('Error interno del servidor', lang) } satisfies ErrorBody });
    return;
  }

  const error: ErrorBody = { message: translate(known.message, lang) };
  if (known.details) {
    error.details = Object.fromEntries(Object.entries(known.details).map(([field, list]) => [field, list.map((m) => translate(m, lang))]));
  }
  res.status(known.status).json({ error });
};
