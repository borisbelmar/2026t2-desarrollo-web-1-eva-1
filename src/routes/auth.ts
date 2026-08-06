import { Router } from 'express';
import { login, logout, renderLogin, renderRegister, register } from '../controllers/auth.controller';

export const authRouter = Router();

authRouter.get('/register', renderRegister);
authRouter.post('/register', register);
authRouter.get('/login', renderLogin);
authRouter.post('/login', login);
authRouter.post('/logout', logout);
