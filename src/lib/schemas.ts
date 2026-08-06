import { z } from 'zod';

// ponytail: .pipe() porque z.email() valida antes de .trim(); así trim/lowercase corren primero
const email = z.string().trim().toLowerCase().pipe(z.email('El email no es válido.'));

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'El nombre es obligatorio.'),
  lastName: z.string().trim().min(1, 'El apellido es obligatorio.'),
  email,
  password: z.string().min(8, 'La contraseña necesita al menos 8 caracteres.'),
}, { error: 'Datos inválidos.' });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'La contraseña es obligatoria.'),
}, { error: 'Datos inválidos.' });

export const recipeSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio.'),
  description: z.string().trim().min(1, 'La descripción es obligatoria.'),
  content: z.string().trim().min(1, 'La preparación es obligatoria.'),
}, { error: 'Datos inválidos.' });

export function errorMessage(error: z.ZodError): string {
  return error.issues.map((i) => i.message).join(' ');
}
