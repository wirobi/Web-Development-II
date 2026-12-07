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
  authorName: string;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  keywords: string[];
  createdAt: string;
  updatedAt: string;
  english: NewsTranslation | null;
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
  english?: NewsTranslation | null;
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
  english: ArticleTranslation | null;
}

// Lo que la API pública entrega de un anuncio aprobado: sin datos del pago.
export type PublicAd = Pick<Ad, 'id' | 'advertiserName' | 'type' | 'title' | 'content' | 'imageUrl' | 'english'>;

export interface AdInput {
  packageId: number;
  type: AdType;
  title: string;
  content: string;
  imageUrl: string | null;
  card: { holder: string; number: string; expiry: string; cvv: string };
  english?: ArticleTranslation | null;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'cliente' | 'publicitario';
  planId: number;
}
