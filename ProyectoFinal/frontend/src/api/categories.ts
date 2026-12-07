import type { Category } from '../types';
import { api } from './client';

export const fetchCategories = (signal?: AbortSignal) =>
  api<{ categories: Category[] }>('/categories', { signal }).then((r) => r.categories);
export const saveCategory = (data: { name: string; description: string | null }, id?: number) =>
  api<{ category: Category }>(id ? `/categories/${id}` : '/categories', { method: id ? 'PUT' : 'POST', body: data });
export const deleteCategory = (id: number) => api<void>(`/categories/${id}`, { method: 'DELETE' });
