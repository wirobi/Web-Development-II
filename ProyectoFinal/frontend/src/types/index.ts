export type Role = 'cliente' | 'publicitario' | 'admin';
export type AdType = 'ficha' | 'anuncio' | 'publirreportaje';
export type AdStatus = 'pendiente' | 'aprobada' | 'rechazada';

export type Language = 'es' | 'en';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  language: Language;
  planId: number | null;
  planName: string | null;
  maxSaved: number | null;
  adFree: boolean;
}

export interface Plan {
  id: number;
  name: string;
  price: number;
  description: string;
  maxSaved: number | null;
  adFree: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  newsCount: number;
}

export interface News {
  id: number;
  title: string;
  content: string;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  authorName: string;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  keywords: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NewsInput {
  title: string;
  content: string;
  imageUrl: string | null;
  categoryId: number;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  keywords: string[];
}

export interface AdPackage {
  id: number;
  name: string;
  price: number;
  durationDays: number;
  description: string;
}

export interface Ad {
  id: number;
  advertiserName: string;
  packageName: string;
  durationDays: number;
  type: AdType;
  title: string;
  content: string;
  imageUrl: string | null;
  status: AdStatus;
  reviewedAt: string | null;
  createdAt: string;
  amount: number | null;
  cardLast4: string | null;
}

export type PublicAd = Pick<Ad, 'id' | 'advertiserName' | 'type' | 'title' | 'content' | 'imageUrl'>;

export interface AdInput {
  packageId: number;
  type: AdType;
  title: string;
  content: string;
  imageUrl: string | null;
  card: { holder: string; number: string; expiry: string; cvv: string };
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'cliente' | 'publicitario';
  planId: number;
  language: Language;
}
