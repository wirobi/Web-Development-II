import type { Request, Response } from 'express';
import { findCategoryById } from '../models/categoryModel.js';
import { createNews, deleteNews, findNewsById, listNews, updateNews } from '../models/newsModel.js';
import type { NewsBody, NewsQuery } from '../validators/newsValidators.js';
import { HttpError } from '../utils/httpError.js';
import { currentUser, idParam } from '../utils/request.js';

async function assertCategory(categoryId: number): Promise<void> {
  if (!(await findCategoryById(categoryId))) throw new HttpError(400, 'La categoría elegida no existe');
}

export async function getNews(req: Request, res: Response): Promise<void> {
  // Los tipos de Express no reflejan la conversión hecha por validate.
  const filters = req.query as unknown as NewsQuery;
  res.json({ news: await listNews(filters) });
}

export async function getNewsById(req: Request, res: Response): Promise<void> {
  const news = await findNewsById(idParam(req));
  if (!news) throw new HttpError(404, 'La noticia no existe');
  res.json({ news });
}

export async function postNews(req: Request, res: Response): Promise<void> {
  const body: NewsBody = req.body;
  await assertCategory(body.categoryId);
  const id = await createNews(currentUser(req).id, body);
  res.status(201).json({ news: await findNewsById(id) });
}

export async function putNews(req: Request, res: Response): Promise<void> {
  const body: NewsBody = req.body;
  const id = idParam(req);
  await assertCategory(body.categoryId);
  if (!(await updateNews(id, body))) throw new HttpError(404, 'La noticia no existe');
  res.json({ news: await findNewsById(id) });
}

export async function removeNews(req: Request, res: Response): Promise<void> {
  if (!(await deleteNews(idParam(req)))) throw new HttpError(404, 'La noticia no existe');
  res.status(204).end();
}
