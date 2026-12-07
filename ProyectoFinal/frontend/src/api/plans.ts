import type { Plan } from '../types';
import { api } from './client';

export const fetchPlans = (signal?: AbortSignal) => api<{ plans: Plan[] }>('/plans', { signal }).then((r) => r.plans);
