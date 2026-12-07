import { Router } from 'express';
import { getNews, getNewsById, postNews, putNews, removeNews } from '../controllers/newsController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { idParams } from '../validators/commonValidators.js';
import { newsBody, newsQuery } from '../validators/newsValidators.js';

export const newsRoutes = Router();
const adminOnly = [requireAuth, requireRole('admin')];

newsRoutes.get('/', validate({ query: newsQuery }), getNews);
newsRoutes.get('/:id', validate({ params: idParams }), getNewsById);
newsRoutes.post('/', ...adminOnly, validate({ body: newsBody }), postNews);
newsRoutes.put('/:id', ...adminOnly, validate({ params: idParams, body: newsBody }), putNews);
newsRoutes.delete('/:id', ...adminOnly, validate({ params: idParams }), removeNews);
