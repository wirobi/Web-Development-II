import { Router } from 'express';
import { getApprovedAds, getMyAds, getPackages, getPendingAds, patchReview, postAd } from '../controllers/adController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { adBody, reviewBody } from '../validators/adValidators.js';
import { idParams } from '../validators/commonValidators.js';

export const adPackageRoutes = Router();
adPackageRoutes.get('/', getPackages);

export const adRoutes = Router();

adRoutes.get('/approved', getApprovedAds);
adRoutes.post('/', requireAuth, requireRole('publicitario'), validate({ body: adBody }), postAd);
adRoutes.get('/mine', requireAuth, requireRole('publicitario'), getMyAds);
adRoutes.get('/pending', requireAuth, requireRole('admin'), getPendingAds);
adRoutes.patch(
  '/:id/review',
  requireAuth,
  requireRole('admin'),
  validate({ params: idParams, body: reviewBody }),
  patchReview,
);
