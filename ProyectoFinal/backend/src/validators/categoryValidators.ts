import { z } from 'zod';
import { optionalText } from './commonValidators.js';

export const categoryBody = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(60, 'Máximo 60 caracteres'),
  description: optionalText(500),
});

export type CategoryBody = z.infer<typeof categoryBody>;
