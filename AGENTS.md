# AGENTS.md — Contexto del proyecto

## Qué es esto

**Recetario Digital**: app para guardar recetas de cocina en la nube; usuarios publican recetas que otros pueden ver. Proyecto de curso (IPSS, Desarrollo Web 1, 2026 T2, evaluación 1). Fuente de verdad del dominio: `docs/BRIEF.md` (modelos `User` y `Recipe`)

## Stack

- Node.js + TypeScript 7 + Express 5.2.1, patrón MVC.
- Vistas: express-handlebars 9.0.1, extensión `.hbs`, `defaultLayout: 'main'`.
- Bootstrap 5.3 vía CDN en el layout (sin pipeline de assets).
- Persistencia: Prisma 7 + SQLite vía driver adapter `@prisma/adapter-better-sqlite3` (v7 NO trae engine propio; adapter obligatorio).
- Validación: **Zod 4** (`src/lib/schemas.ts`), `.safeParse()` en controllers (vistas y API comparten schema).
- Dev: `tsx watch`. Build: `tsc`. Tipos: `@types/express` v5.

## Estructura

```
src/
  index.ts                  # bootstrap: dotenv/config, PORT env (default 3000), app.listen
  app.ts                    # engine .hbs, express.json(), monta routers
  db.ts                     # singleton: export const prisma = new PrismaClient({ adapter })
  lib/schemas.ts            # schemas zod: registerSchema, loginSchema, recipeSchema + errorMessage()
  generated/prisma/         # client generado (gitignored; entry point es client.ts)
  controllers/              # un export nombrado por handler (req, res) => void
  routes/
    index.ts                # rutas de VISTA (root): GET / -> render home
    api.ts                  # rutas API: Router montado en /api
  views/
    layouts/main.hbs        # {{{body}}} + Bootstrap CDN
    home.hbs
prisma/
  schema.prisma             # User 1:N Recipe (FK createdById)
  migrations/               # SQL versionado (commit siempre)
prisma.config.ts            # config v7: schema, migrations, datasource url (dotenv)
scripts/smoke-db.ts         # smoke DB descartable: npx tsx scripts/smoke-db.ts
```

## Convenciones (decididas en sesión, respetarlas)

- **Vistas en root, API detrás de `/api`.** Toda ruta API nueva va en `src/routes/api.ts` (hereda el prefijo por el mount `app.use('/api', apiRouter)`); NUNCA poner prefijo `/api` a mano en rutas de vista ni rutas de vista en `api.ts`.
- Controllers nombrados por acción: `renderHome`, `getHealth`.
- **Validación de body con Zod** (`src/lib/schemas.ts`): un schema por form/endpoint, compartido entre controller de vista y de API. `safeParse()` + `errorMessage(parsed.error)` junta los mensajes en un string para `error` (vistas y JSON). Transforms (`trim`, `toLowerCase`) van ANTES del check de formato via `.pipe()` (si no, el check corre sobre el string sin trim).
- **Conventional Commits en inglés** (ej. `feat: scaffold Express MVC app ...`).
- Rama principal: `main`. Repo: https://github.com/borisbelmar/2026t2-desarrollo-web-1-eva-1 (público).
- Sin framework de tests. Verificación = levantar server y curl; para DB, `npx tsx scripts/smoke-db.ts`.

## Gotchas aprendidos (no re-descubrir)

- **TypeScript 7 eliminó `moduleResolution: "node"`** → tsconfig usa `module: "Node16"` (emite CJS porque `package.json` tiene `"type": "commonjs"`; imports relativos sin extensión siguen OK).
- **`tsc` no copia `.hbs` ni `public/`** → `npm run build` hace `rm -rf dist` + copia vistas y assets. El `rm -rf` es obligatorio: `cp -r src/views dist/views` con destino existente crea `dist/views/views` anidado y rompe el lookup de vistas. Usar siempre `npm run build`, nunca `tsc` pelado.
- **Prisma 7 genera ESM por defecto** (`import.meta`) → crashea en `node dist` (CJS). Fix ya aplicado: `moduleFormat = "cjs"` en `generator client` de `prisma/schema.prisma`. No quitarlo.
- `__dirname` funciona en dev (tsx) y prod porque todo es CJS; no migrar a ESM sin revisar esto.
- Puerto 3000 puede estar ocupado en la máquina del usuario → probar con `PORT=31xx node dist/index.js`.
- `JWT_SECRET` requerido en `.env` (ver `.env.example`); `src/lib/jwt.ts` lanza error al boot si falta.
- Auth: JWT en cookie httpOnly `token` (vistas) o `Authorization: Bearer` (API). Middleware en `src/middleware/auth.ts`: `attachUser` global, `requireAuth`, `requireOwner` (deja receta en `res.locals.recipe`).
- NUNCA serializar `User` pelado en JSON (expone hash): usar selects seguros (`USER_SAFE`/`AUTHOR_SAFE` en `src/controllers/api/`).
- **Prisma 7: importar client desde `./generated/prisma/client`** (el generator `prisma-client` no emite `index.ts`).
- **Prisma 7: `datasource.url` ya NO va en el schema** → vive en `prisma.config.ts` (carga `.env` vía `dotenv/config`). No agregar `url` a `schema.prisma`.
- **`DATABASE_URL` se resuelve relativa al CWD, no al schema** → `dev.db` queda en la raíz; correr CLI y server siempre desde la raíz del repo.
- **Client generado está gitignored** → tras clonar: `npm i && npx prisma generate && npx prisma migrate dev` antes de `npm run build` (o `tsc` falla con "Cannot find module './generated/prisma/client'").
- `prisma.config.ts` está fuera del `include` de tsconfig → lleva `/// <reference types="node" />` en la primera línea; no quitarla o el editor reclama `process`.
- `prisma init` instala carpetas de skills (`.claude/`, `.windsurf/`, `.agents/`) → borrarlas, son ruido del CLI.

## Comandos

```bash
npm run dev          # tsx watch src/index.ts
npm run build        # tsc + copia vistas a dist
npm start            # node dist/index.js
npm run db:migrate   # prisma migrate dev (migra + regenera client)
npm run db:generate  # prisma generate
npm run db:studio    # UI de datos
```

Verificación rápida tras cambios de rutas:

```bash
npm run build && PORT=3100 node dist/index.js &
curl localhost:3100/            # 200 text/html
curl localhost:3100/api/health  # 200 {"status":"ok"}
```

## Implementado (etapa 2)

- ~~Persistencia~~ ✔ Prisma 7 + SQLite, modelos `User` y `Recipe` migrados.
- ✔ Auth: registro/login/logout, passwords con Argon2id, sesiones JWT (cookie httpOnly en vistas, Bearer en API).
- ✔ CRUD de recetas: vistas con forms + API JSON espejo; editar/borrar solo el autor.
- ✔ Diseño propio "cocina editorial" en `src/public/css/main.css` (Fraunces + Instrument Sans).
- ✔ Validación de body con Zod en registro, login y recetas (`src/lib/schemas.ts`).

## Pendiente (etapas posteriores, NO implementar sin pedirlo)

- Tests, refresh tokens, rate limiting, CSRF tokens (mitigado con sameSite=lax).
