import type { ErrorRequestHandler } from 'express';
import { DatabaseError } from 'pg';
import { HttpError } from '../utils/httpError.js';

interface ErrorBody {
  message: string;
  details?: Record<string, string[]>;
}

// Errores de body-parser (JSON mal formado o demasiado grande) traen un `type`.
const hasType = (err: unknown): err is { type: string } =>
  typeof err === 'object' && err !== null && 'type' in err && typeof err.type === 'string';

// Traduce los códigos de PostgreSQL a errores HTTP. Devuelve null si no los reconoce.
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

// Único punto donde se responde un error. Los inesperados nunca exponen detalle interno.
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const known = normalize(err);
  if (!known) {
    console.error('Error inesperado:', err);
    res.status(500).json({ error: { message: 'Error interno del servidor' } satisfies ErrorBody });
    return;
  }

  const error: ErrorBody = { message: known.message };
  if (known.details) error.details = known.details;
  res.status(known.status).json({ error });
};
