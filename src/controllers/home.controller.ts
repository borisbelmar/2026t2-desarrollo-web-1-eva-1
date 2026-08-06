import type { Request, Response } from 'express';

export function renderHome(_req: Request, res: Response): void {
  res.render('home', { title: 'Recetario Digital' });
}
