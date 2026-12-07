import type { Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export const COOKIE_NAME = 'token';

// La cookie exige HTTPS en producción y permite probar la sesión por HTTP en local.
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
} as const;

export function startSession(res: Response, userId: number): void {
  const token = jwt.sign({}, env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions['expiresIn']>,
  });
  // La cookie comparte la caducidad del token para que el navegador deje de enviar una sesión vencida.
  const decoded = jwt.decode(token);
  const exp = typeof decoded === 'object' && decoded?.exp ? decoded.exp * 1000 : Date.now() + 86_400_000;
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: exp - Date.now() });
}

export function endSession(res: Response): void {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export function readSession(req: Request): number | null {
  const token: unknown = req.cookies?.[COOKIE_NAME];
  if (typeof token !== 'string') return null;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload !== 'object') return null;
    const id = Number(payload.sub);
    return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
  } catch {
    return null;
  }
}
