import type { RequestHandler } from 'express';
import { z } from 'zod';
import { HttpError } from '../utils/httpError.js';

z.config(z.locales.es());

type Part = 'body' | 'params' | 'query';
type Schemas = Partial<Record<Part, z.ZodType>>;

const PARTS: Part[] = ['body', 'params', 'query'];

// Valida body, params y query con Zod. Si todo es válido, reemplaza cada parte por el dato ya tipado.
export const validate =
  (schemas: Schemas): RequestHandler =>
  (req, _res, next) => {
    const details: Record<string, string[]> = {};
    const parsed: Partial<Record<Part, unknown>> = {};

    for (const part of PARTS) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (result.success) {
        parsed[part] = result.data;
        continue;
      }
      for (const issue of result.error.issues) {
        const field = issue.path.join('.') || part;
        (details[field] ??= []).push(issue.message);
      }
    }

    if (Object.keys(details).length > 0) {
      next(new HttpError(400, 'Datos de entrada inválidos', details));
      return;
    }

    // En Express 5 `req.query` es un getter: se redefine en lugar de asignarlo.
    for (const part of PARTS) {
      if (part in parsed) {
        Object.defineProperty(req, part, { value: parsed[part], writable: true, configurable: true, enumerable: true });
      }
    }
    next();
  };
