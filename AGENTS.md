# AGENTS.md — Contexto del proyecto

## Qué es esto

**Recetario Digital**: app para guardar recetas de cocina en la nube; usuarios publican recetas que otros pueden ver. Proyecto de curso (IPSS, Desarrollo Web 1, 2026 T2, evaluación 1). Fuente de verdad del dominio: `docs/BRIEF.md` (modelos `User` y `Recipe`)

## Stack

- Node.js + TypeScript 7 + Express 5.2.1, patrón MVC.
- Vistas: express-handlebars 9.0.1, extensión `.hbs`, `defaultLayout: 'main'`.
- Bootstrap 5.3 vía CDN en el layout (sin pipeline de assets).
- Dev: `tsx watch`. Build: `tsc`. Tipos: `@types/express` v5.

## Estructura

```
src/
  index.ts                  # bootstrap: PORT env (default 3000), app.listen
  app.ts                    # engine .hbs, express.json(), monta routers
  controllers/              # un export nombrado por handler (req, res) => void
  routes/
    index.ts                # rutas de VISTA (root): GET / -> render home
    api.ts                  # rutas API: Router montado en /api
  views/
    layouts/main.hbs        # {{{body}}} + Bootstrap CDN
    home.hbs
```

## Convenciones (decididas en sesión, respetarlas)

- **Vistas en root, API detrás de `/api`.** Toda ruta API nueva va en `src/routes/api.ts` (hereda el prefijo por el mount `app.use('/api', apiRouter)`); NUNCA poner prefijo `/api` a mano en rutas de vista ni rutas de vista en `api.ts`.
- Controllers nombrados por acción: `renderHome`, `getHealth`.
- **Conventional Commits en inglés** (ej. `feat: scaffold Express MVC app ...`).
- Rama principal: `main`. Repo: https://github.com/borisbelmar/2026t2-desarrollo-web-1-eva-1 (público).
- Sin tests aún; etapa 1 solo scaffold. Verificación = levantar server y curl.

## Gotchas aprendidos (no re-descubrir)

- **TypeScript 7 eliminó `moduleResolution: "node"`** → tsconfig usa `module: "Node16"` (emite CJS porque `package.json` tiene `"type": "commonjs"`; imports relativos sin extensión siguen OK).
- **`tsc` no copia `.hbs`** → `npm run build` incluye `cp -r src/views dist/views`. Usar siempre `npm run build`, nunca `tsc` pelado, o `node dist` falla con "Failed to lookup view".
- `__dirname` funciona en dev (tsx) y prod porque todo es CJS; no migrar a ESM sin revisar esto.
- Puerto 3000 puede estar ocupado en la máquina del usuario → probar con `PORT=31xx node dist/index.js`.

## Comandos

```bash
npm run dev     # tsx watch src/index.ts
npm run build   # tsc + copia vistas a dist
npm start       # node dist/index.js
```

Verificación rápida tras cambios de rutas:

```bash
npm run build && PORT=3100 node dist/index.js &
curl localhost:3100/            # 200 text/html
curl localhost:3100/api/health  # 200 {"status":"ok"}
```

## Pendiente (etapas posteriores, NO implementar sin pedirlo)

- Modelos `User` (id, firstName, lastName, email, password) y `Recipe` (name, description, content, created_by → User).
- Persistencia, auth, CRUD de recetas.
