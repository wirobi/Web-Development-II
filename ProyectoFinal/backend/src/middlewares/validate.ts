import type { RequestHandler } from 'express';
import { z } from 'zod';
import { langOf } from '../i18n/messages.js';
import { HttpError } from '../utils/httpError.js';

// El idioma inglés se pasa en cada safeParse: cambiar z.config por petición lo compartiría entre validaciones simultáneas.
z.config(z.locales.es());
const englishDefaults = z.locales.en().localeError;

type Part = 'body' | 'params' | 'query';
type Schemas = Partial<Record<Part, z.ZodType>>;

const PARTS: Part[] = ['body', 'params', 'query'];

export const validate =
  (schemas: Schemas): RequestHandler =>
  (req, _res, next) => {
    const details: Record<string, string[]> = {};
    const lang = langOf(req);
    const parsed: Partial<Record<Part, unknown>> = {};

    for (const part of PARTS) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part], lang === 'en' ? { error: englishDefaults } : undefined);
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

    // Express 5 expone req.query mediante un getter. Redefinirlo permite entregar los valores convertidos por Zod.
    for (const part of PARTS) {
      if (part in parsed) {
        Object.defineProperty(req, part, { value: parsed[part], writable: true, configurable: true, enumerable: true });
      }
    }
    next();
  };
