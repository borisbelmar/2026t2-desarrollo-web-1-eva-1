import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db';
import { verifyToken } from '../lib/jwt';

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return req.cookies?.token ?? null;
}

function isApi(req: Request): boolean {
  return req.originalUrl.startsWith('/api');
}

export async function attachUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = extractToken(req);
  const userId = token ? verifyToken(token) : null;
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, firstName: true, lastName: true, email: true },
    });
    if (user) {
      req.user = user;
      res.locals.user = user;
    }
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (req.user) {
    next();
    return;
  }
  if (isApi(req)) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }
  res.redirect('/login');
}

// Carga la receta y exige que req.user sea el autor; la deja en res.locals.recipe
export async function requireOwner(req: Request, res: Response, next: NextFunction): Promise<void> {
  const id = Number(req.params.id);
  const recipe = Number.isInteger(id)
    ? await prisma.recipe.findUnique({ where: { id }, include: { createdBy: true } })
    : null;
  if (!recipe) {
    if (isApi(req)) res.status(404).json({ error: 'Receta no encontrada' });
    else res.status(404).render('error', { title: 'No encontrada', message: 'Esa receta no existe.' });
    return;
  }
  if (recipe.createdById !== req.user!.id) {
    if (isApi(req)) res.status(403).json({ error: 'No eres el autor de esta receta' });
    else res.status(403).render('error', { title: 'Prohibido', message: 'Solo el autor puede modificar esta receta.' });
    return;
  }
  res.locals.recipe = recipe;
  next();
}
