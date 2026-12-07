import type { Request } from 'express';
import type { Language } from '../types/domain.js';

const EN: Record<string, string> = {
  'Datos de entrada inválidos': 'Invalid input data',
  'El JSON enviado está mal formado': 'The submitted JSON is malformed',
  'La petición es demasiado grande': 'The request is too large',
  'Los datos enviados no son válidos': 'The submitted data is not valid',
  'Ya existe un registro con esos datos': 'A record with that data already exists',
  'La operación choca con registros relacionados': 'The operation conflicts with related records',
  'Error interno del servidor': 'Internal server error',

  'Debes iniciar sesión': 'You must sign in',
  'Tu sesión ya no es válida': 'Your session is no longer valid',
  'No tienes permiso para esta acción': 'You do not have permission to do this',
  'Correo o contraseña incorrectos': 'Incorrect email or password',
  'Demasiados intentos de inicio de sesión. Intenta más tarde.': 'Too many sign-in attempts. Try again later.',
  'Ese correo ya está registrado': 'That email is already registered',

  'El plan elegido no existe': 'The selected plan does not exist',
  'El paquete elegido no existe': 'The selected package does not exist',
  'La categoría elegida no existe': 'The selected category does not exist',
  'La categoría no existe': 'The category does not exist',
  'La noticia no existe': 'The news article does not exist',
  'El anuncio no existe': 'The ad does not exist',
  'Este anuncio ya fue revisado': 'This ad has already been reviewed',

  'Ingresa el nombre del titular': 'Enter the cardholder name',
  'El número de tarjeta debe tener 16 dígitos': 'The card number must have 16 digits',
  'Usa el formato MM/AA': 'Use the MM/YY format',
  'La tarjeta está vencida': 'The card has expired',
  'El CVV debe tener 3 dígitos': 'The CVV must have 3 digits',
  'Ingresa los datos de la tarjeta para pagar el plan': 'Enter your card details to pay for the plan',
  'Elige un paquete': 'Choose a package',
  'Elige un tipo de contenido válido': 'Choose a valid content type',
  'El título debe tener al menos 3 caracteres': 'The title must be at least 3 characters long',
  'El título debe tener al menos 5 caracteres': 'The title must be at least 5 characters long',
  'El contenido debe tener al menos 10 caracteres': 'The content must be at least 10 characters long',
  'El contenido debe tener al menos 20 caracteres': 'The content must be at least 20 characters long',
  'El estado debe ser aprobada o rechazada': 'The status must be approved or rejected',
  'Ingresa un correo válido': 'Enter a valid email address',
  'El nombre debe tener al menos 2 caracteres': 'The name must be at least 2 characters long',
  'La contraseña debe tener al menos 8 caracteres': 'The password must be at least 8 characters long',
  'La contraseña no puede superar 72 caracteres': 'The password cannot exceed 72 characters',
  'La contraseña debe incluir al menos una letra': 'The password must include at least one letter',
  'La contraseña debe incluir al menos un número': 'The password must include at least one number',
  'Elige un tipo de cuenta válido': 'Choose a valid account type',
  'Elige un idioma válido': 'Choose a valid language',
  'Elige un plan': 'Choose a plan',
  'Ingresa tu contraseña': 'Enter your password',
  'El identificador debe ser un número': 'The identifier must be a number',
  'El identificador no es válido': 'The identifier is not valid',
  'Ingresa una URL válida que empiece con http:// o https://': 'Enter a valid URL starting with http:// or https://',
  'La URL es demasiado larga': 'The URL is too long',
  'Cada palabra clave admite 60 caracteres': 'Each keyword allows up to 60 characters',
  'Máximo 10 palabras clave': 'Maximum 10 keywords',
  'Elige una categoría': 'Choose a category',
  'El nombre debe incluir letras o números': 'The name must include letters or numbers',
};

const EN_PATTERNS: [RegExp, (...groups: string[]) => string][] = [
  [/^Tienes (\d+) noticias? guardadas? y el plan (.+) (?:no permite guardar noticias|permite (\d+))\. Quita las que sobren antes de cambiar\.$/, (count, plan, limit) => {
    const capacity = limit ? `allows up to ${limit} saved articles` : 'does not allow saving articles';
    return `You have ${count} saved ${count === '1' ? 'article' : 'articles'} and the ${plan} plan ${capacity}. Remove the extra saved articles before switching.`;
  }],
  [/^Ya tienes el plan (.+)$/, (plan) => `You already have the ${plan} plan`],
  [/^Máximo (\d+) caracteres$/, (max) => `Maximum ${max} characters`],
  [/^Ruta no encontrada: (.+)$/, (route) => `Route not found: ${route}`],
  [/^El plan (.+) no incluye guardar noticias\. Mejora a Pro o Max\.$/, (plan) => `The ${plan} plan does not include saving news. Upgrade to Pro or Max.`],
  [/^Llegaste al límite de (\d+) noticias guardadas de tu plan\. Quita una o mejora a Max\.$/, (max) => `You reached your plan's limit of ${max} saved articles. Remove one or upgrade to Max.`],
  [/^No se puede eliminar: tiene (\d+) noticia\(s\) asociada\(s\)$/, (count) => `It cannot be deleted: it has ${count} associated article(s)`],
  [/^La (latitud|longitud) debe ser un número$/, (axis) => `${axis === 'latitud' ? 'Latitude' : 'Longitude'} must be a number`],
  [/^La (latitud|longitud) fuera de rango$/, (axis) => `${axis === 'latitud' ? 'Latitude' : 'Longitude'} is out of range`],
];

export function translate(message: string, lang: Language): string {
  if (lang === 'es') return message;
  const exact = EN[message];
  if (exact) return exact;
  for (const [pattern, build] of EN_PATTERNS) {
    const match = pattern.exec(message);
    if (match) return build(...match.slice(1));
  }
  return message;
}

export function langOf(req: Request): Language {
  const header = req.header('accept-language') ?? '';
  for (const part of header.split(',')) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (code === 'en' || code === 'es') return code;
  }
  return 'es';
}
