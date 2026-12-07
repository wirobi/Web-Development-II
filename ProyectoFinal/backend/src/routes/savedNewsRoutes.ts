import { Router } from 'express';
import { deleteSaved, getSaved, putSaved } from '../controllers/savedNewsController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { idParams } from '../validators/commonValidators.js';

export const savedNewsRoutes = Router();
savedNewsRoutes.use(requireAuth, requireRole('cliente'));

savedNewsRoutes.get('/', getSaved);
savedNewsRoutes.put('/:id', validate({ params: idParams }), putSaved);
savedNewsRoutes.delete('/:id', validate({ params: idParams }), deleteSaved);
