import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { withTransaction } from '../config/db.js';
import { createUser, findCredentialsByEmail, findUserById, updateUserLanguage, updateUserPlan } from '../models/userModel.js';
import { createSubscriptionPayment, findPlanById, listSubscriptionPayments } from '../models/planModel.js';
import type { LanguageBody, LoginBody, PlanBody, RegisterBody } from '../validators/authValidators.js';
import { HttpError } from '../utils/httpError.js';
import { endSession, startSession } from '../utils/session.js';
import { currentUser } from '../utils/request.js';

const SALT_ROUNDS = 10;
// Iguala el tiempo de respuesta cuando el correo no existe.
const DUMMY_HASH = bcrypt.hashSync('relleno-sin-uso', SALT_ROUNDS);

export async function register(req: Request, res: Response): Promise<void> {
  const { card, ...body }: RegisterBody = req.body;

  const plan = body.planId === null ? null : await findPlanById(body.planId);
  if (body.planId !== null && !plan) throw new HttpError(400, 'El plan elegido no existe');
  // El importe sale del catálogo, nunca del cliente.
  const charge = plan && plan.price > 0 ? plan : null;
  if (charge && !card) throw new HttpError(400, 'Datos de entrada inválidos', { card: ['Ingresa los datos de la tarjeta para pagar el plan'] });
  if (await findCredentialsByEmail(body.email)) throw new HttpError(409, 'Ese correo ya está registrado');

  const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);
  const { id, payment } = await withTransaction(async (client) => {
    const id = await createUser({ ...body, passwordHash }, client);
    const payment = charge && card ? await createSubscriptionPayment(client, id, charge, card.number.slice(-4)) : null;
    return { id, payment };
  });
  const user = await findUserById(id);
  if (!user) throw new Error('El usuario recién creado no se encontró');

  startSession(res, user.id);
  res.status(201).json({ user, payment });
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
  const { id } = currentUser(req);
  await updateUserLanguage(id, body.language);
  res.json({ user: await findUserById(id) });
}

export async function setPlan(req: Request, res: Response): Promise<void> {
  const body: PlanBody = req.body;
  res.json(await updateUserPlan(currentUser(req).id, body.planId, body.card));
}

export async function getPayments(req: Request, res: Response): Promise<void> {
  res.json({ payments: await listSubscriptionPayments(currentUser(req).id) });
}
