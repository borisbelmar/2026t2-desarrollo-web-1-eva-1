import type { Request, Response } from 'express';
import { prisma } from '../db';

export async function renderHome(_req: Request, res: Response): Promise<void> {
  const recipes = await prisma.recipe.findMany({
    orderBy: { id: 'desc' },
    take: 6,
    include: { createdBy: true },
  });
  res.render('home', { title: 'Recetario Digital', recipes });
}
