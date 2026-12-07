import type { RequestHandler } from 'express';
import type { Role } from '../types/domain.js';
import { findUserById } from '../models/userModel.js';
import { HttpError } from '../utils/httpError.js';
import { endSession, readSession } from '../utils/session.js';

export const requireAuth: RequestHandler = async (req, res, next) => {
  const id = readSession(req);
  if (id === null) throw new HttpError(401, 'Debes iniciar sesión');
  // La autorización usa el rol actual aunque el token se haya emitido antes de un cambio de permisos.
  const user = await findUserById(id);
  if (!user) {
    endSession(res);
    throw new HttpError(401, 'Tu sesión ya no es válida');
  }
  req.user = user;
  next();
};

export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      next(new HttpError(401, 'Debes iniciar sesión'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new HttpError(403, 'No tienes permiso para esta acción'));
      return;
    }
    next();
  };
