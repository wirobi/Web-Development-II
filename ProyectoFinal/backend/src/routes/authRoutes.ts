import { Router } from 'express';
import { login, logout, me, register, setLanguage } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { limitLogin } from '../middlewares/limitLogin.js';
import { validate } from '../middlewares/validate.js';
import { languageBody, loginBody, registerBody } from '../validators/authValidators.js';

export const authRoutes = Router();

authRoutes.post('/register', validate({ body: registerBody }), register);
authRoutes.post('/login', validate({ body: loginBody }), limitLogin, login);
authRoutes.post('/logout', logout);
authRoutes.get('/me', requireAuth, me);
authRoutes.patch('/language', requireAuth, validate({ body: languageBody }), setLanguage);
