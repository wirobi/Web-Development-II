import type { News } from '../types';
import { api } from './client';

export const fetchSaved = (signal?: AbortSignal) =>
  api<{ news: News[] }>('/saved', { ...(signal && { signal }) }).then((r) => r.news);
export const saveNews = (id: number) => api<void>(`/saved/${id}`, { method: 'PUT' });
export const unsaveNews = (id: number) => api<void>(`/saved/${id}`, { method: 'DELETE' });
