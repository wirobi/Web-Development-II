import type { CardInput, Language, PlanResult, RegisterInput, SubscriptionPayment, User } from '../types';
import { api } from './client';

export const fetchMe = () => api<{ user: User }>('/auth/me').then((r) => r.user);
export const login = (email: string, password: string) =>
  api<{ user: User }>('/auth/login', { method: 'POST', body: { email, password } }).then((r) => r.user);
export const register = (data: RegisterInput) => api<PlanResult>('/auth/register', { method: 'POST', body: data });
export const logout = () => api<void>('/auth/logout', { method: 'POST' });
export const updateLanguage = (language: Language) =>
  api<{ user: User }>('/auth/language', { method: 'PATCH', body: { language } }).then((r) => r.user);
export const updatePlan = (planId: number, card?: CardInput) =>
  api<PlanResult>('/auth/plan', { method: 'PATCH', body: card ? { planId, card } : { planId } });
export const fetchPayments = () => api<{ payments: SubscriptionPayment[] }>('/auth/payments').then((r) => r.payments);
