import { z } from 'zod';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(150, 'Máximo 150 caracteres')
  .pipe(z.email({ error: 'Ingresa un correo válido' }));

export const registerBody = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(100, 'Máximo 100 caracteres'),
  email,
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    // bcrypt solo procesa los primeros 72 bytes de la contraseña.
    .max(72, 'La contraseña no puede superar 72 caracteres')
    .refine((value) => Buffer.byteLength(value) <= 72, 'La contraseña no puede superar 72 caracteres')
    .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra')
    .regex(/\d/, 'La contraseña debe incluir al menos un número'),
  // El administrador no se registra desde la interfaz: se crea solo por seed.
  role: z.enum(['cliente', 'publicitario'], { error: 'Elige un tipo de cuenta válido' }),
  planId: z.number({ error: 'Elige un plan' }).int().positive('Elige un plan'),
  language: z.enum(['es', 'en'], { error: 'Elige un idioma válido' }).default('es'),
});

export const languageBody = z.object({
  language: z.enum(['es', 'en'], { error: 'Elige un idioma válido' }),
});

export const loginBody = z.object({
  email,
  password: z.string().min(1, 'Ingresa tu contraseña'),
});

export type RegisterBody = z.infer<typeof registerBody>;
export type LoginBody = z.infer<typeof loginBody>;
export type LanguageBody = z.infer<typeof languageBody>;
