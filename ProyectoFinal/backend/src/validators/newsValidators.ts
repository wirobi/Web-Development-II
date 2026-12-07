import { z } from 'zod';
import { imageUrl, optionalText } from './commonValidators.js';

const coordinate = (min: number, max: number, label: string) =>
  z
    .number({ error: `${label} debe ser un número` })
    .min(min, `${label} fuera de rango`)
    .max(max, `${label} fuera de rango`);

// La deduplicación evita que el alta masiva intente actualizar dos veces la misma palabra clave.
const keywords = z
  .array(z.string().trim().toLowerCase().min(1).max(60, 'Cada palabra clave admite 60 caracteres'))
  .max(10, 'Máximo 10 palabras clave')
  .default([])
  .transform((list) => [...new Set(list)]);

const article = z.object({
  title: z.string().trim().min(5, 'El título debe tener al menos 5 caracteres').max(200, 'Máximo 200 caracteres'),
  content: z.string().trim().min(20, 'El contenido debe tener al menos 20 caracteres'),
  locationName: optionalText(150),
  keywords,
});

export const newsBody = z
  .object({
    ...article.shape,
    english: article.extend({ keywords: keywords.nullable().optional().transform((value) => value ?? null) }).nullish(),
    imageUrl,
    categoryId: z.number({ error: 'Elige una categoría' }).int().positive('Elige una categoría'),
    latitude: coordinate(-90, 90, 'La latitud'),
    longitude: coordinate(-180, 180, 'La longitud'),
  });

export const newsQuery = z.object({
  q: z.string().trim().max(100, 'Máximo 100 caracteres').optional(),
  category: z.string().trim().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type NewsBody = z.infer<typeof newsBody>;
export type NewsQuery = z.infer<typeof newsQuery>;
