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
  createdAt: Date;
}

export interface UserCredentials extends User {
  passwordHash: string;
}

export interface Plan {
  id: number;
  name: string;
  price: number;
  description: string;
  maxSaved: number | null;
  adFree: boolean;
}

export interface SubscriptionPayment {
  id: number;
  planName: string;
  amount: number;
  cardLast4: string;
  paidAt: Date;
}

export type PaymentStatus = 'aprobado' | 'rechazado' | 'reembolsado';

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
  imageUrl: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  authorId: number;
  authorName: string;
  latitude: number;
  longitude: number;
  locationName: string | null;
  keywords: string[];
  createdAt: Date;
  updatedAt: Date;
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
  advertiserId: number;
  advertiserName: string;
  packageId: number;
  packageName: string;
  durationDays: number;
  type: AdType;
  title: string;
  content: string;
  imageUrl: string | null;
  status: AdStatus;
  reviewedAt: Date | null;
  createdAt: Date;
  amount: number | null;
  cardLast4: string | null;
  paymentStatus: PaymentStatus | null;
}

export type PublicAd = Pick<Ad, 'id' | 'advertiserName' | 'type' | 'title' | 'content' | 'imageUrl'>;
