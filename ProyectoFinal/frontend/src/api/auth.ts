import type { Language, RegisterInput, User } from '../types';
import { api } from './client';

export const fetchMe = () => api<{ user: User }>('/auth/me').then((r) => r.user);
export const login = (email: string, password: string) =>
  api<{ user: User }>('/auth/login', { method: 'POST', body: { email, password } }).then((r) => r.user);
export const register = (data: RegisterInput) =>
  api<{ user: User }>('/auth/register', { method: 'POST', body: data }).then((r) => r.user);
export const logout = () => api<void>('/auth/logout', { method: 'POST' });
export const updateLanguage = (language: Language) =>
  api<{ user: User }>('/auth/language', { method: 'PATCH', body: { language } }).then((r) => r.user);
