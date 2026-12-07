import { z } from 'zod';
import { optionalText } from './commonValidators.js';

const category = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(60, 'Máximo 60 caracteres'),
  description: optionalText(500),
});

export const categoryBody = category.extend({ english: category.nullish() });

export type CategoryBody = z.infer<typeof categoryBody>;
