import { Router } from 'express';
import { getHealth } from '../controllers/health.controller';
import { apiLogin, apiLogout, apiRegister } from '../controllers/api/auth.controller';
import {
  apiCreateRecipe,
  apiDeleteRecipe,
  apiGetRecipe,
  apiListRecipes,
  apiUpdateRecipe,
} from '../controllers/api/recipe.controller';
import { requireAuth, requireOwner } from '../middleware/auth';

export const apiRouter = Router();

apiRouter.get('/health', getHealth);

apiRouter.post('/auth/register', apiRegister);
apiRouter.post('/auth/login', apiLogin);
apiRouter.post('/auth/logout', apiLogout);

apiRouter.get('/recipes', apiListRecipes);
apiRouter.get('/recipes/:id', apiGetRecipe);
apiRouter.post('/recipes', requireAuth, apiCreateRecipe);
apiRouter.put('/recipes/:id', requireAuth, requireOwner, apiUpdateRecipe);
apiRouter.delete('/recipes/:id', requireAuth, requireOwner, apiDeleteRecipe);
