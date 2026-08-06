import { Router } from 'express';
import {
  createRecipe,
  deleteRecipe,
  renderEditRecipe,
  renderNewRecipe,
  renderRecipe,
  renderRecipes,
  updateRecipe,
} from '../controllers/recipe.controller';
import { requireAuth, requireOwner } from '../middleware/auth';

export const recipesRouter = Router();

recipesRouter.get('/', renderRecipes);
recipesRouter.get('/new', requireAuth, renderNewRecipe);
recipesRouter.post('/', requireAuth, createRecipe);
recipesRouter.get('/:id', renderRecipe);
recipesRouter.get('/:id/edit', requireAuth, requireOwner, renderEditRecipe);
recipesRouter.post('/:id/edit', requireAuth, requireOwner, updateRecipe);
recipesRouter.post('/:id/delete', requireAuth, requireOwner, deleteRecipe);
