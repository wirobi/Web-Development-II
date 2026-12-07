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

// Date cuenta los meses desde 0: sin restar 1, la fecha marca el fin de la vigencia.
const notExpired = (value: string) => {
  const [month, year] = value.split('/').map(Number);
  return new Date(2000 + year!, month!, 1) > new Date();
};

export const card = z.object({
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

export type CardInput = z.infer<typeof card>;
