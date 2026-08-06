# AGENTS.md — Contexto del proyecto

## Qué es esto

**Recetario Digital**: app para guardar recetas de cocina en la nube; usuarios publican recetas que otros pueden ver. Proyecto de curso (IPSS, Desarrollo Web 1, 2026 T2, evaluación 1). Fuente de verdad del dominio: `docs/BRIEF.md` (modelos `User` y `Recipe`)

## Stack

- Node.js + TypeScript 7 + Express 5.2.1, patrón MVC.
- Vistas: express-handlebars 9.0.1, extensión `.hbs`, `defaultLayout: 'main'`.
- Bootstrap 5.3 vía CDN en el layout (sin pipeline de assets).
- Persistencia: Prisma 7 + SQLite vía driver adapter `@prisma/adapter-better-sqlite3` (v7 NO trae engine propio; adapter obligatorio).
- Dev: `tsx watch`. Build: `tsc`. Tipos: `@types/express` v5.

## Estructura

```
src/
  index.ts                  # bootstrap: dotenv/config, PORT env (default 3000), app.listen
  app.ts                    # engine .hbs, express.json(), monta routers
  db.ts                     # singleton: export const prisma = new PrismaClient({ adapter })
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
- **Conventional Commits en inglés** (ej. `feat: scaffold Express MVC app ...`).
- Rama principal: `main`. Repo: https://github.com/borisbelmar/2026t2-desarrollo-web-1-eva-1 (público).
- Sin framework de tests. Verificación = levantar server y curl; para DB, `npx tsx scripts/smoke-db.ts`.

## Gotchas aprendidos (no re-descubrir)

- **TypeScript 7 eliminó `moduleResolution: "node"`** → tsconfig usa `module: "Node16"` (emite CJS porque `package.json` tiene `"type": "commonjs"`; imports relativos sin extensión siguen OK).
- **`tsc` no copia `.hbs`** → `npm run build` incluye `cp -r src/views dist/views`. Usar siempre `npm run build`, nunca `tsc` pelado, o `node dist` falla con "Failed to lookup view".
- `__dirname` funciona en dev (tsx) y prod porque todo es CJS; no migrar a ESM sin revisar esto.
- Puerto 3000 puede estar ocupado en la máquina del usuario → probar con `PORT=31xx node dist/index.js`.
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

## Pendiente (etapas posteriores, NO implementar sin pedirlo)

- ~~Persistencia~~ ✔ Prisma 7 + SQLite, modelos `User` y `Recipe` migrados.
- Hash de passwords, auth, CRUD de recetas (controllers que usen `src/db.ts`).
