import { Router } from 'express';
import { getCategories, postCategory, putCategory, removeCategory } from '../controllers/categoryController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { categoryBody } from '../validators/categoryValidators.js';
import { idParams } from '../validators/commonValidators.js';

export const categoryRoutes = Router();
const adminOnly = [requireAuth, requireRole('admin')];

categoryRoutes.get('/', getCategories);
categoryRoutes.post('/', ...adminOnly, validate({ body: categoryBody }), postCategory);
categoryRoutes.put('/:id', ...adminOnly, validate({ params: idParams, body: categoryBody }), putCategory);
categoryRoutes.delete('/:id', ...adminOnly, validate({ params: idParams }), removeCategory);
