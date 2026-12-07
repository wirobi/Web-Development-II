import type { Category, CategoryTranslation, News, NewsInput, Plan } from '../types';
import { api } from './client';

export const fetchPlans = (signal?: AbortSignal) => api<{ plans: Plan[] }>('/plans', { ...(signal && { signal }) }).then((r) => r.plans);

export const fetchCategories = (signal?: AbortSignal) =>
  api<{ categories: Category[] }>('/categories', { ...(signal && { signal }) }).then((r) => r.categories);
export const saveCategory = (data: CategoryTranslation & { english?: CategoryTranslation | null }, id?: number) =>
  api<{ category: Category }>(id ? `/categories/${id}` : '/categories', { method: id ? 'PUT' : 'POST', body: data });
export const deleteCategory = (id: number) => api<void>(`/categories/${id}`, { method: 'DELETE' });

export interface NewsFilters {
  q?: string;
  category?: string;
}

export function fetchNews(filters: NewsFilters = {}, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  const query = params.toString();
  return api<{ news: News[] }>(`/news${query ? `?${query}` : ''}`, { ...(signal && { signal }) }).then((r) => r.news);
}
export const fetchNewsById = (id: number, signal?: AbortSignal) =>
  api<{ news: News }>(`/news/${id}`, { ...(signal && { signal }) }).then((r) => r.news);
export const saveNews = (data: NewsInput, id?: number) =>
  api<{ news: News }>(id ? `/news/${id}` : '/news', { method: id ? 'PUT' : 'POST', body: data }).then((r) => r.news);
export const deleteNews = (id: number) => api<void>(`/news/${id}`, { method: 'DELETE' });
