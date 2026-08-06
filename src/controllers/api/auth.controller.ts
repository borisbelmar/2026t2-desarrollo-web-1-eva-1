import type { Request, Response } from 'express';
import argon2 from 'argon2';
import { prisma } from '../../db';
import { Prisma } from '../../generated/prisma/client';
import { signToken } from '../../lib/jwt';
import { errorMessage, loginSchema, registerSchema } from '../../lib/schemas';

const USER_SAFE = { id: true, firstName: true, lastName: true, email: true } as const;

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export async function apiRegister(req: Request, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ error: errorMessage(parsed.error) });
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
  const parsed = loginSchema.safeParse(req.body);
  const user = parsed.success
    ? await prisma.user.findUnique({ where: { email: parsed.data.email } })
    : null;

  if (!parsed.success || !user || !(await argon2.verify(user.password, parsed.data.password))) {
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
