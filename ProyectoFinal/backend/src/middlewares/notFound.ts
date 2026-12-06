import type { RequestHandler } from 'express';
import { HttpError } from '../utils/httpError.js';

// Se registra después de todas las rutas: lo que llega aquí no existe.
export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
};
