import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { recordLoginAttempt } from '../models/loginRateModel.js';
import { HttpError } from '../utils/httpError.js';

export const limitLogin: RequestHandler = async (req, res, next) => {
  // Solo se usa la cabecera sustituida por el proxy de Vercel cuando la API corre en esa plataforma.
  const forwarded = process.env['VERCEL'] === '1' ? req.get('x-vercel-forwarded-for')?.trim() : undefined;
  const ip = forwarded && isIP(forwarded) ? forwarded : req.socket.remoteAddress ?? 'unknown';
  const key = createHmac('sha256', env.JWT_SECRET).update('login:' + ip).digest('hex');
  const retryAfter = await recordLoginAttempt(key);
  if (retryAfter) {
    res.set('Retry-After', String(retryAfter));
    throw new HttpError(429, 'Demasiados intentos de inicio de sesión. Intenta más tarde.');
  }
  next();
};
