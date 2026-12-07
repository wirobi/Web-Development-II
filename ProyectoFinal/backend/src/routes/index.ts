import { Router } from 'express';
import { adPackageRoutes, adRoutes } from './adRoutes.js';
import { authRoutes } from './authRoutes.js';
import { categoryRoutes } from './categoryRoutes.js';
import { newsRoutes } from './newsRoutes.js';
import { planRoutes } from './planRoutes.js';
import { savedRoutes } from './savedRoutes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
apiRouter.use('/auth', authRoutes);
apiRouter.use('/plans', planRoutes);
apiRouter.use('/categories', categoryRoutes);
apiRouter.use('/news', newsRoutes);
apiRouter.use('/saved', savedRoutes);
apiRouter.use('/ad-packages', adPackageRoutes);
apiRouter.use('/ads', adRoutes);
