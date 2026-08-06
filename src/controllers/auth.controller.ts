import type { Request, Response } from 'express';
import argon2 from 'argon2';
import { prisma } from '../db';
import { Prisma } from '../generated/prisma/client';
import { signToken } from '../lib/jwt';
import { errorMessage, loginSchema, registerSchema } from '../lib/schemas';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const, // ponytail: sameSite=lax mitiga CSRF en forms; token CSRF si se exige después
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function setAuthCookie(res: Response, userId: number): void {
  res.cookie('token', signToken(userId), COOKIE_OPTIONS);
}

export function renderRegister(_req: Request, res: Response): void {
  res.render('auth/register', { title: 'Crear cuenta — Recetario' });
}

export async function register(req: Request, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  const { firstName, lastName, email } = req.body ?? {};
  const values = { firstName, lastName, email };

  if (!parsed.success) {
    res.status(422).render('auth/register', {
      title: 'Crear cuenta — Recetario',
      error: errorMessage(parsed.error),
      values,
    });
    return;
  }

  try {
    const user = await prisma.user.create({
      data: {
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        email: parsed.data.email,
        password: await argon2.hash(parsed.data.password),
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
  const parsed = loginSchema.safeParse(req.body);
  const user = parsed.success
    ? await prisma.user.findUnique({ where: { email: parsed.data.email } })
    : null;

  // ponytail: mensaje genérico para no revelar si el email existe; timing oracle se ignora (proyecto curso)
  if (!parsed.success || !user || !(await argon2.verify(user.password, parsed.data.password))) {
    res.status(401).render('auth/login', {
      title: 'Entrar — Recetario',
      error: 'Email o contraseña incorrectos.',
      values: { email: req.body?.email },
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
