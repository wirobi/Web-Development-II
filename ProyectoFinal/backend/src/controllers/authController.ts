import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { createUser, findCredentialsByEmail, findUserById, updateUserLanguage } from '../models/userModel.js';
import { findPlanById } from '../models/planModel.js';
import type { LanguageBody, LoginBody, RegisterBody } from '../validators/authValidators.js';
import { HttpError } from '../utils/httpError.js';
import { endSession, startSession } from '../utils/session.js';

const SALT_ROUNDS = 10;
// El hash de relleno reduce las diferencias de tiempo entre un correo inexistente y una contraseña incorrecta.
const DUMMY_HASH = bcrypt.hashSync('relleno-sin-uso', SALT_ROUNDS);

export async function register(req: Request, res: Response): Promise<void> {
  const body: RegisterBody = req.body;

  if (!(await findPlanById(body.planId))) throw new HttpError(400, 'El plan elegido no existe');
  if (await findCredentialsByEmail(body.email)) throw new HttpError(409, 'Ese correo ya está registrado');

  const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);
  const id = await createUser({ ...body, passwordHash });
  const user = await findUserById(id);
  if (!user) throw new Error('El usuario recién creado no se encontró');

  startSession(res, user.id);
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response): Promise<void> {
  const body: LoginBody = req.body;
  const credentials = await findCredentialsByEmail(body.email);
  const valid = await bcrypt.compare(body.password, credentials?.passwordHash ?? DUMMY_HASH);
  if (!credentials || !valid) throw new HttpError(401, 'Correo o contraseña incorrectos');

  const { passwordHash: _omitido, ...user } = credentials;
  startSession(res, user.id);
  res.json({ user });
}

export function logout(_req: Request, res: Response): void {
  endSession(res);
  res.status(204).end();
}

export function me(req: Request, res: Response): void {
  res.json({ user: req.user });
}

export async function setLanguage(req: Request, res: Response): Promise<void> {
  const body: LanguageBody = req.body;
  await updateUserLanguage(req.user!.id, body.language);
  res.json({ user: await findUserById(req.user!.id) });
}
