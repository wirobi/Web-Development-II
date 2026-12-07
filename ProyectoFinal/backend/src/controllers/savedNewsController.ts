import type { Request, Response } from 'express';
import { listSavedNews, removeSavedNews, saveNewsForUser } from '../models/savedNewsModel.js';
import { currentUser, idParam } from '../utils/request.js';

export async function getSaved(req: Request, res: Response): Promise<void> {
  res.json({ news: await listSavedNews(currentUser(req).id) });
}

export async function putSaved(req: Request, res: Response): Promise<void> {
  await saveNewsForUser(currentUser(req).id, idParam(req));
  res.status(204).end();
}

export async function deleteSaved(req: Request, res: Response): Promise<void> {
  await removeSavedNews(currentUser(req).id, idParam(req));
  res.status(204).end();
}
