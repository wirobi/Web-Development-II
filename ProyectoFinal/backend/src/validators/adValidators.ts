import { z } from 'zod';
import { card, optionalImageUrl } from './commonValidators.js';

const article = z.object({
  title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(150, 'Máximo 150 caracteres'),
  content: z.string().trim().min(10, 'El contenido debe tener al menos 10 caracteres'),
});

export const adBody = article.extend({
  packageId: z.number({ error: 'Elige un paquete' }).int().positive('Elige un paquete'),
  type: z.enum(['ficha', 'anuncio', 'publirreportaje'], { error: 'Elige un tipo de contenido válido' }),
  imageUrl: optionalImageUrl,
  card,
});

export const reviewBody = z.object({
  status: z.enum(['aprobada', 'rechazada'], { error: 'El estado debe ser aprobada o rechazada' }),
});

export type AdBody = z.infer<typeof adBody>;
export type ReviewBody = z.infer<typeof reviewBody>;
