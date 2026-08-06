import type { Request, Response } from 'express';
import argon2 from 'argon2';
import { prisma } from '../db';
import { Prisma } from '../generated/prisma/client';
import { signToken } from '../lib/jwt';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const, // ponytail: sameSite=lax mitiga CSRF en forms; token CSRF si se exige después
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setAuthCookie(res: Response, userId: number): void {
  res.cookie('token', signToken(userId), COOKIE_OPTIONS);
}

export function renderRegister(_req: Request, res: Response): void {
  res.render('auth/register', { title: 'Crear cuenta — Recetario' });
}

export async function register(req: Request, res: Response): Promise<void> {
  const { firstName, lastName, email, password } = req.body ?? {};
  const values = { firstName, lastName, email };

  if (!firstName?.trim() || !lastName?.trim() || !EMAIL_RE.test(email ?? '') || (password ?? '').length < 8) {
    res.status(422).render('auth/register', {
      title: 'Crear cuenta — Recetario',
      error: 'Revisa los datos: nombre y apellido son obligatorios, el email debe ser válido y la contraseña necesita al menos 8 caracteres.',
      values,
    });
    return;
  }

  try {
    const user = await prisma.user.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password: await argon2.hash(password),
      },
    });
    setAuthCookie(res, user.id);
    res.redirect('/recipes');
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      res.status(409).render('auth/register', {
        title: 'Crear cuenta — Recetario',
        error: 'Ya existe una cuenta con ese email.',
        values,
      });
      return;
    }
    throw e;
  }
}

export function renderLogin(_req: Request, res: Response): void {
  res.render('auth/login', { title: 'Entrar — Recetario' });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body ?? {};
  const user = EMAIL_RE.test(email ?? '')
    ? await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })
    : null;

  // ponytail: mensaje genérico para no revelar si el email existe; timing oracle se ignora (proyecto curso)
  if (!user || !(await argon2.verify(user.password, password ?? ''))) {
    res.status(401).render('auth/login', {
      title: 'Entrar — Recetario',
      error: 'Email o contraseña incorrectos.',
      values: { email },
    });
    return;
  }

  setAuthCookie(res, user.id);
  res.redirect('/recipes');
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie('token', COOKIE_OPTIONS);
  res.redirect('/');
}
