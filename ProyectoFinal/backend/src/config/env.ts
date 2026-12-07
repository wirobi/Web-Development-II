import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
    PORT: z.coerce.number().int().positive().default(4000),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    // En la nube el proveedor entrega una sola URL de conexión; en local se usan las variables separadas.
    DATABASE_URL: z.url({ protocol: /^postgres(?:ql)?$/ }).optional(),
    DB_HOST: z.string().min(1).optional(),
    DB_PORT: z.coerce.number().int().positive().default(5432),
    DB_NAME: z.string().min(1).optional(),
    DB_USER: z.string().min(1).optional(),
    DB_PASSWORD: z.string().default(''),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET debe tener al menos 32 caracteres'),
    JWT_EXPIRES_IN: z.string().default('1d'),
  })
  .refine((data) => data.DATABASE_URL || (data.DB_HOST && data.DB_NAME && data.DB_USER), {
    message: 'Define DATABASE_URL o DB_HOST, DB_NAME y DB_USER',
    path: ['DATABASE_URL'],
  });

// Detiene el arranque si falta una variable, en lugar de fallar en la primera petición.
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const fields = z.flattenError(parsed.error).fieldErrors;
  throw new Error(`Variables de entorno inválidas: ${JSON.stringify(fields)}`);
}

export const env = parsed.data;
