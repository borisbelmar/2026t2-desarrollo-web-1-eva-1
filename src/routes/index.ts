import { Router } from 'express';
import { renderHome } from '../controllers/home.controller';

export const router = Router();

router.get('/', renderHome);
