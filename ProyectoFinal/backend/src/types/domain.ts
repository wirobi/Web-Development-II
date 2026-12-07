export type Role = 'cliente' | 'publicitario' | 'admin';
export type AdType = 'ficha' | 'anuncio' | 'publirreportaje';
export type AdStatus = 'pendiente' | 'aprobada' | 'rechazada';

export interface ArticleTranslation {
  title: string;
  content: string;
}

export interface NewsTranslation extends ArticleTranslation {
  locationName: string | null;
  keywords: string[] | null;
}

export interface CategoryTranslation {
  name: string;
  description: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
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

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  newsCount: number;
  english: CategoryTranslation | null;
}

export interface News {
  id: number;
  title: string;
  content: string;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
  categoryNameEn: string | null;
  categorySlug: string;
  authorId: number;
  authorName: string;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  keywords: string[];
  createdAt: Date;
  updatedAt: Date;
  english: NewsTranslation | null;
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
  english: ArticleTranslation | null;
}

export type PublicAd = Pick<Ad, 'id' | 'advertiserName' | 'type' | 'title' | 'content' | 'imageUrl' | 'english'>;
