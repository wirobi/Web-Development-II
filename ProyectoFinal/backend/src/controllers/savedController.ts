import type { Request, Response } from 'express';
import { listSavedNews, removeSavedNews, saveNewsForUser } from '../models/savedModel.js';

export async function getSaved(req: Request, res: Response): Promise<void> {
  res.json({ news: await listSavedNews(req.user!.id) });
}

export async function putSaved(req: Request, res: Response): Promise<void> {
  await saveNewsForUser(req.user!.id, Number(req.params['id']));
  res.status(204).end();
}

export async function deleteSaved(req: Request, res: Response): Promise<void> {
  await removeSavedNews(req.user!.id, Number(req.params['id']));
  res.status(204).end();
}
