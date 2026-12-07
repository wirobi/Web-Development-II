import type { Request, Response } from 'express';
import { listPlans } from '../models/planModel.js';

export async function getPlans(_req: Request, res: Response): Promise<void> {
  res.json({ plans: await listPlans() });
}
