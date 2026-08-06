import { Router } from 'express';
import { renderHome } from '../controllers/home.controller';
import { authRouter } from './auth';
import { recipesRouter } from './recipes';

export const router = Router();

router.get('/', renderHome);
router.use(authRouter);
router.use('/recipes', recipesRouter);
