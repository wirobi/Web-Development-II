import type { News, NewsInput } from '../types';
import { api } from './client';

export interface NewsFilters {
  q?: string;
  category?: string;
}

export function fetchNews(filters: NewsFilters = {}, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  const query = params.toString();
  return api<{ news: News[] }>(`/news${query ? `?${query}` : ''}`, { signal }).then((r) => r.news);
}
export const fetchNewsById = (id: number, signal?: AbortSignal) =>
  api<{ news: News }>(`/news/${id}`, { signal }).then((r) => r.news);
export const saveNews = (data: NewsInput, id?: number) =>
  api<{ news: News }>(id ? `/news/${id}` : '/news', { method: id ? 'PUT' : 'POST', body: data }).then((r) => r.news);
export const deleteNews = (id: number) => api<void>(`/news/${id}`, { method: 'DELETE' });
