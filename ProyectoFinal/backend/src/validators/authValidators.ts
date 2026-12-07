import { z } from 'zod';
import { card } from './commonValidators.js';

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
  // El administrador solo se crea por seed.
  role: z.enum(['cliente', 'publicitario'], { error: 'Elige un tipo de cuenta válido' }),
  planId: z.number({ error: 'Elige un plan' }).int().positive('Elige un plan').nullish(),
  language: z.enum(['es', 'en'], { error: 'Elige un idioma válido' }).default('es'),
  // El controlador exige la tarjeta si el plan tiene precio.
  card: card.optional(),
})
  .superRefine((value, ctx) => {
    if (value.role === 'cliente' && !value.planId) ctx.addIssue({ code: 'custom', path: ['planId'], message: 'Elige un plan' });
  })
  .transform((value) => ({ ...value, planId: value.role === 'cliente' ? value.planId! : null }));

export const languageBody = z.object({
  language: z.enum(['es', 'en'], { error: 'Elige un idioma válido' }),
});

export const planBody = z.object({
  planId: z.number({ error: 'Elige un plan' }).int().positive('Elige un plan'),
  // Solo se exige al subir de plan.
  card: card.optional(),
});

export const loginBody = z.object({
  email,
  password: z.string().min(1, 'Ingresa tu contraseña'),
});

export type RegisterBody = z.infer<typeof registerBody>;
export type LoginBody = z.infer<typeof loginBody>;
export type LanguageBody = z.infer<typeof languageBody>;
export type PlanBody = z.infer<typeof planBody>;
