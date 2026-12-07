import type { Request } from 'express';
import type { User } from '../types/domain.js';
import { HttpError } from './httpError.js';

export function currentUser(req: Request): User {
  if (!req.user) throw new HttpError(401, 'Debes iniciar sesión');
  return req.user;
}

export const idParam = (req: Request): number => Number(req.params['id']);
