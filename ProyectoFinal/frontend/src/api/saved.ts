import type { News } from '../types';
import { api } from './client';

export const fetchSaved = (signal?: AbortSignal) =>
  api<{ news: News[] }>('/saved', { signal }).then((r) => r.news);
export const addToSaved = (id: number) => api<void>(`/saved/${id}`, { method: 'PUT' });
export const removeFromSaved = (id: number) => api<void>(`/saved/${id}`, { method: 'DELETE' });
