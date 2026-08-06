import type { Request, Response } from 'express';
import argon2 from 'argon2';
import { prisma } from '../../db';
import { Prisma } from '../../generated/prisma/client';
import { signToken } from '../../lib/jwt';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USER_SAFE = { id: true, firstName: true, lastName: true, email: true } as const;

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export async function apiRegister(req: Request, res: Response): Promise<void> {
  const { firstName, lastName, email, password } = req.body ?? {};
  if (!firstName?.trim() || !lastName?.trim() || !EMAIL_RE.test(email ?? '') || (password ?? '').length < 8) {
    res.status(422).json({ error: 'Datos inválidos: nombre, apellido, email válido y contraseña de al menos 8 caracteres son obligatorios.' });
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
      select: USER_SAFE,
    });
    const token = signToken(user.id);
    res.cookie('token', token, COOKIE_OPTIONS);
    res.status(201).json({ user, token });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      res.status(409).json({ error: 'Ya existe una cuenta con ese email.' });
      return;
    }
    throw e;
  }
}

export async function apiLogin(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body ?? {};
  const user = EMAIL_RE.test(email ?? '')
    ? await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })
    : null;

  if (!user || !(await argon2.verify(user.password, password ?? ''))) {
    res.status(401).json({ error: 'Email o contraseña incorrectos.' });
    return;
  }

  const token = signToken(user.id);
  res.cookie('token', token, COOKIE_OPTIONS);
  res.json({ user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email }, token });
}

export function apiLogout(_req: Request, res: Response): void {
  res.clearCookie('token', COOKIE_OPTIONS);
  res.status(204).end();
}
