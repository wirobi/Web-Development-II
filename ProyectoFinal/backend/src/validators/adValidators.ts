import { z } from 'zod';
import { optionalImageUrl } from './commonValidators.js';

// Date interpreta el mes desde cero. Pasarle el mes de la tarjeta conserva la vigencia hasta su último día.
const notExpired = (value: string) => {
  const [month, year] = value.split('/').map(Number);
  return new Date(2000 + year!, month!, 1) > new Date();
};

const card = z.object({
  holder: z.string().trim().min(2, 'Ingresa el nombre del titular').max(100),
  number: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^\d{16}$/, 'El número de tarjeta debe tener 16 dígitos')),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, { error: 'Usa el formato MM/AA', abort: true })
    .refine(notExpired, 'La tarjeta está vencida'),
  cvv: z.string().regex(/^\d{3}$/, 'El CVV debe tener 3 dígitos'),
});

const article = z.object({
  title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(150, 'Máximo 150 caracteres'),
  content: z.string().trim().min(10, 'El contenido debe tener al menos 10 caracteres'),
});

export const adBody = article.extend({
  packageId: z.number({ error: 'Elige un paquete' }).int().positive('Elige un paquete'),
  type: z.enum(['ficha', 'anuncio', 'publirreportaje'], { error: 'Elige un tipo de contenido válido' }),
  english: article.nullish(),
  imageUrl: optionalImageUrl,
  card,
});

export const reviewBody = z.object({
  status: z.enum(['aprobada', 'rechazada'], { error: 'El estado debe ser aprobada o rechazada' }),
});

export type AdBody = z.infer<typeof adBody>;
export type ReviewBody = z.infer<typeof reviewBody>;
