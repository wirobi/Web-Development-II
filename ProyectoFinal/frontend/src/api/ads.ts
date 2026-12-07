import type { Ad, AdInput, AdPackage, PublicAd } from '../types';
import { api } from './client';

export const fetchPackages = (signal?: AbortSignal) =>
  api<{ packages: AdPackage[] }>('/ad-packages', { ...(signal && { signal }) }).then((r) => r.packages);
export const fetchApprovedAds = (signal?: AbortSignal) =>
  api<{ ads: PublicAd[] }>('/ads/approved', { ...(signal && { signal }) }).then((r) => r.ads);
export const fetchMyAds = (signal?: AbortSignal) =>
  api<{ ads: Ad[] }>('/ads/mine', { ...(signal && { signal }) }).then((r) => r.ads);
export const fetchPendingAds = (signal?: AbortSignal) =>
  api<{ ads: Ad[] }>('/ads/pending', { ...(signal && { signal }) }).then((r) => r.ads);
export const createAd = (data: AdInput) => api<{ ad: Ad }>('/ads', { method: 'POST', body: data }).then((r) => r.ad);
export const reviewAd = (id: number, status: 'aprobada' | 'rechazada') =>
  api<{ ad: Ad }>(`/ads/${id}/review`, { method: 'PATCH', body: { status } }).then((r) => r.ad);
