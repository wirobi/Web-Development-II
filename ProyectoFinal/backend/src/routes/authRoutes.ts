import { Router } from 'express';
import { getPayments, login, logout, me, register, setLanguage, setPlan } from '../controllers/authController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { loginRateLimit } from '../middlewares/loginRateLimit.js';
import { validate } from '../middlewares/validate.js';
import { languageBody, loginBody, planBody, registerBody } from '../validators/authValidators.js';

export const authRoutes = Router();

authRoutes.post('/register', validate({ body: registerBody }), register);
authRoutes.post('/login', validate({ body: loginBody }), loginRateLimit, login);
authRoutes.post('/logout', logout);
authRoutes.get('/me', requireAuth, me);
authRoutes.patch('/language', requireAuth, validate({ body: languageBody }), setLanguage);
authRoutes.patch('/plan', requireAuth, requireRole('cliente'), validate({ body: planBody }), setPlan);
authRoutes.get('/payments', requireAuth, requireRole('cliente'), getPayments);
