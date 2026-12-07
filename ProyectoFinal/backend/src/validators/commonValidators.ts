import { z } from 'zod';

// Las llaves son INTEGER: un valor mayor provocaría un error de rango en PostgreSQL.
const MAX_INT = 2_147_483_647;

export const idParams = z.object({
  id: z.coerce
    .number({ error: 'El identificador debe ser un número' })
    .int()
    .positive('El identificador no es válido')
    .max(MAX_INT, 'El identificador no es válido'),
});

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .nullish()
    .transform((value) => value || null);

// Solo http/https, para descartar esquemas como javascript: en las imágenes.
export const imageUrl = z
  .url({ protocol: /^https?$/, error: 'Ingresa una URL válida que empiece con http:// o https://' })
  .max(500, 'La URL es demasiado larga');

export const optionalImageUrl = imageUrl
  .nullish()
  .transform((value) => value ?? null);
