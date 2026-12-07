import { Router } from 'express';
import { deleteSaved, getSaved, putSaved } from '../controllers/savedController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { idParams } from '../validators/commonValidators.js';

// Guardar noticias es una función del lector (rol cliente); el tope depende de su plan.
export const savedRoutes = Router();
savedRoutes.use(requireAuth, requireRole('cliente'));

savedRoutes.get('/', getSaved);
savedRoutes.put('/:id', validate({ params: idParams }), putSaved);
savedRoutes.delete('/:id', validate({ params: idParams }), deleteSaved);
