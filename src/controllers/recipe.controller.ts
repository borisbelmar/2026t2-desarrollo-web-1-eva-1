import type { Request, Response } from 'express';
import { prisma } from '../db';
import { errorMessage, recipeSchema } from '../lib/schemas';

export async function renderRecipes(_req: Request, res: Response): Promise<void> {
  const recipes = await prisma.recipe.findMany({
    orderBy: { id: 'desc' },
    include: { createdBy: true },
  });
  res.render('recipes/index', { title: 'Recetas — Recetario', recipes });
}

export async function renderRecipe(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const recipe = Number.isInteger(id)
    ? await prisma.recipe.findUnique({ where: { id }, include: { createdBy: true } })
    : null;
  if (!recipe) {
    res.status(404).render('error', { title: 'No encontrada', message: 'Esa receta no existe.' });
    return;
  }
  const steps = recipe.content.split('\n').map((s) => s.trim()).filter(Boolean)
    .map((text, i) => ({ n: i + 1, text }));
  res.render('recipes/show', {
    title: `${recipe.name} — Recetario`,
    recipe,
    steps,
    isOwner: req.user?.id === recipe.createdById,
  });
}

export function renderNewRecipe(_req: Request, res: Response): void {
  res.render('recipes/new', { title: 'Nueva receta — Recetario', action: '/recipes', submitLabel: 'Publicar receta' });
}

export async function createRecipe(req: Request, res: Response): Promise<void> {
  const { name, description, content } = req.body ?? {};
  const values = { name, description, content };
  const parsed = recipeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).render('recipes/new', { title: 'Nueva receta — Recetario', error: errorMessage(parsed.error), values, action: '/recipes', submitLabel: 'Publicar receta' });
    return;
  }
  const recipe = await prisma.recipe.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      content: parsed.data.content,
      createdById: req.user!.id,
    },
  });
  res.redirect(`/recipes/${recipe.id}`);
}

export function renderEditRecipe(_req: Request, res: Response): void {
  const recipe = res.locals.recipe;
  res.render('recipes/edit', {
    title: `Editar ${recipe.name} — Recetario`,
    values: recipe,
    action: `/recipes/${recipe.id}/edit`,
    submitLabel: 'Guardar cambios',
  });
}

export async function updateRecipe(req: Request, res: Response): Promise<void> {
  const recipe = res.locals.recipe;
  const { name, description, content } = req.body ?? {};
  const values = { id: recipe.id, name, description, content };
  const parsed = recipeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).render('recipes/edit', { title: 'Editar receta — Recetario', error: errorMessage(parsed.error), values, action: `/recipes/${recipe.id}/edit`, submitLabel: 'Guardar cambios' });
    return;
  }
  await prisma.recipe.update({
    where: { id: recipe.id },
    data: { name: parsed.data.name, description: parsed.data.description, content: parsed.data.content },
  });
  res.redirect(`/recipes/${recipe.id}`);
}

export async function deleteRecipe(_req: Request, res: Response): Promise<void> {
  await prisma.recipe.delete({ where: { id: res.locals.recipe.id } });
  res.redirect('/recipes');
}
