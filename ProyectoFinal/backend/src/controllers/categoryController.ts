import type { Request, Response } from 'express';
import { createCategory, deleteCategory, findCategoryById, listCategories, updateCategory } from '../models/categoryModel.js';
import type { CategoryBody } from '../validators/categoryValidators.js';
import { HttpError } from '../utils/httpError.js';
import { slugify } from '../utils/slugify.js';

// El slug se usa en el filtro de la portada: un nombre sin letras ni números lo dejaría vacío.
function toInput(body: CategoryBody) {
  const slug = slugify(body.name);
  if (!slug) throw new HttpError(400, 'El nombre debe incluir letras o números');
  return { ...body, slug };
}

export async function getCategories(_req: Request, res: Response): Promise<void> {
  res.json({ categories: await listCategories() });
}

export async function postCategory(req: Request, res: Response): Promise<void> {
  const id = await createCategory(toInput(req.body));
  res.status(201).json({ category: await findCategoryById(id) });
}

export async function putCategory(req: Request, res: Response): Promise<void> {
  const id = Number(req.params['id']);
  if (!(await updateCategory(id, toInput(req.body)))) throw new HttpError(404, 'La categoría no existe');
  res.json({ category: await findCategoryById(id) });
}

export async function removeCategory(req: Request, res: Response): Promise<void> {
  const id = Number(req.params['id']);
  const category = await findCategoryById(id);
  if (!category) throw new HttpError(404, 'La categoría no existe');
  if (category.newsCount > 0) {
    throw new HttpError(409, `No se puede eliminar: tiene ${category.newsCount} noticia(s) asociada(s)`);
  }
  await deleteCategory(id);
  res.status(204).end();
}
