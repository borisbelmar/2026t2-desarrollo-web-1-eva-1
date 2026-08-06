import type { Request, Response } from 'express';
import { prisma } from '../../db';
import { errorMessage, recipeSchema } from '../../lib/schemas';

const AUTHOR_SAFE = { select: { id: true, firstName: true, lastName: true } } as const;

export async function apiListRecipes(_req: Request, res: Response): Promise<void> {
  const recipes = await prisma.recipe.findMany({
    orderBy: { id: 'desc' },
    include: { createdBy: AUTHOR_SAFE },
  });
  res.json({ recipes });
}

export async function apiGetRecipe(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const recipe = Number.isInteger(id)
    ? await prisma.recipe.findUnique({ where: { id }, include: { createdBy: AUTHOR_SAFE } })
    : null;
  if (!recipe) {
    res.status(404).json({ error: 'Receta no encontrada' });
    return;
  }
  res.json({ recipe });
}

export async function apiCreateRecipe(req: Request, res: Response): Promise<void> {
  const parsed = recipeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ error: errorMessage(parsed.error) });
    return;
  }
  const recipe = await prisma.recipe.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      content: parsed.data.content,
      createdById: req.user!.id,
    },
    include: { createdBy: AUTHOR_SAFE },
  });
  res.status(201).json({ recipe });
}

export async function apiUpdateRecipe(req: Request, res: Response): Promise<void> {
  const parsed = recipeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ error: errorMessage(parsed.error) });
    return;
  }
  const recipe = await prisma.recipe.update({
    where: { id: res.locals.recipe.id },
    data: { name: parsed.data.name, description: parsed.data.description, content: parsed.data.content },
    include: { createdBy: AUTHOR_SAFE },
  });
  res.json({ recipe });
}

export async function apiDeleteRecipe(_req: Request, res: Response): Promise<void> {
  await prisma.recipe.delete({ where: { id: res.locals.recipe.id } });
  res.status(204).end();
}
