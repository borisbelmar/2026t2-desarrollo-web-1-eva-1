# Recetario Digital

Aplicación web para guardar recetas de cocina en la nube: cada usuario puede publicar recetas y ver las de otros usuarios.

Proyecto académico — IPSS, Desarrollo Web 1 (2026 T2).

## Stack

- **Node.js + TypeScript** con **Express 5**, patrón MVC
- Vistas **Handlebars** (`express-handlebars`, archivos `.hbs`)
- **Bootstrap 5** vía CDN + sistema de diseño propio "cocina editorial" (`src/public/css/main.css`, Fraunces + Instrument Sans)
- **Prisma 7 + SQLite** (driver adapter `better-sqlite3`) para persistencia
- Autenticación: **Argon2id** para hash de contraseñas y **JWT** para sesiones (cookie httpOnly en vistas, `Authorization: Bearer` en API)
- Validación de datos: **Zod** (`src/lib/schemas.ts`), compartida entre vistas y API
- `tsx` para desarrollo, `tsc` para build de producción

## Requisitos

- Node.js 18+

## Instalación

```bash
npm install
cp .env.example .env   # luego editar JWT_SECRET por un valor aleatorio
npx prisma generate    # genera el client en src/generated/prisma
npx prisma migrate dev # crea dev.db y aplica migraciones
```

Variables de entorno (`.env`):

| Variable        | Descripción                                    |
|-----------------|------------------------------------------------|
| `DATABASE_URL`  | URL de SQLite, ej. `file:./dev.db`             |
| `JWT_SECRET`    | Secreto para firmar JWT (requerido; sin esto el servidor no arranca) |
| `PORT`          | Puerto del servidor (default `3000`)           |

## Uso

```bash
npm run dev      # desarrollo con recarga automática (tsx watch)
npm run build    # limpia y compila a dist/ (incluye vistas .hbs y public/)
npm start        # producción: node dist/index.js
```

Base de datos (Prisma):

```bash
npm run db:migrate   # prisma migrate dev: aplica migraciones y regenera client
npm run db:generate  # prisma generate: solo regenera el client
npm run db:studio    # prisma studio: UI para explorar/editar datos
```

> La URL de SQLite (`DATABASE_URL`) se resuelve relativa al directorio desde donde se ejecuta el comando: correr siempre desde la raíz del repo.

El servidor escucha en `http://localhost:3000`.

## Endpoints

### Vistas (HTML)

| Método | Ruta                   | Acceso  | Descripción                        |
|--------|------------------------|---------|------------------------------------|
| GET    | `/`                    | público | Home con últimas recetas           |
| GET    | `/register`            | público | Formulario de registro             |
| POST   | `/register`            | público | Crear cuenta (cookie JWT)          |
| GET    | `/login`               | público | Formulario de login                |
| POST   | `/login`               | público | Iniciar sesión (cookie JWT)        |
| POST   | `/logout`              | público | Cerrar sesión                      |
| GET    | `/recipes`             | público | Listado de recetas                 |
| GET    | `/recipes/:id`         | público | Detalle de receta (pasos numerados)|
| GET    | `/recipes/new`         | auth    | Formulario nueva receta            |
| POST   | `/recipes`             | auth    | Crear receta                       |
| GET    | `/recipes/:id/edit`    | autor   | Formulario editar receta           |
| POST   | `/recipes/:id/edit`    | autor   | Actualizar receta                  |
| POST   | `/recipes/:id/delete`  | autor   | Eliminar receta                    |

### API (JSON)

| Método | Ruta                  | Acceso  | Descripción                          |
|--------|-----------------------|---------|--------------------------------------|
| GET    | `/api/health`         | público | Health check → `{ "status": "ok" }`  |
| POST   | `/api/auth/register`  | público | Registro → `{ user, token }`         |
| POST   | `/api/auth/login`     | público | Login → `{ user, token }`            |
| POST   | `/api/auth/logout`    | público | Logout → 204                         |
| GET    | `/api/recipes`        | público | Listar recetas                       |
| GET    | `/api/recipes/:id`    | público | Obtener receta                       |
| POST   | `/api/recipes`        | auth    | Crear receta                         |
| PUT    | `/api/recipes/:id`    | autor   | Actualizar receta                    |
| DELETE | `/api/recipes/:id`    | autor   | Eliminar receta                      |

Convenciones:
- Las rutas de vista viven en la raíz y las de API detrás de `/api`.
- Autenticación API: header `Authorization: Bearer <token>` (también acepta la cookie de sesión).
- Las respuestas JSON nunca incluyen el hash de contraseña.
- Errores: `401` sin sesión, `403` si no eres el autor, `404` si no existe, `409` email duplicado, `422` datos inválidos.

Ejemplo rápido:

```bash
# registro + crear receta con el token devuelto
TOKEN=$(curl -s -X POST localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"firstName":"Ana","lastName":"Perez","email":"ana@test.cl","password":"secreto123"}' \
  | jq -r .token)

curl -X POST localhost:3000/api/recipes \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Pan amasado","description":"El de la abuela","content":"Mezclar.\nAmasar.\nHornear."}'
```

## Estructura

```
src/
  index.ts                  # bootstrap del servidor (PORT, listen)
  app.ts                    # app Express: engine .hbs, middlewares, routers
  db.ts                     # singleton PrismaClient (adapter better-sqlite3)
  generated/prisma/         # client generado (gitignored, vía prisma generate)
  lib/
    jwt.ts                  # firmar/verificar JWT (lee JWT_SECRET)
    schemas.ts              # schemas zod: registerSchema, loginSchema, recipeSchema + errorMessage()
  middleware/
    auth.ts                 # attachUser, requireAuth, requireOwner
  types/
    express.d.ts            # req.user tipado
  controllers/              # handlers de vistas (req, res)
    api/                    # handlers de API JSON
  routes/
    index.ts                # rutas de vista (root): home + mount de auth y recipes
    auth.ts                 # /register, /login, /logout
    recipes.ts              # /recipes...
    api.ts                  # rutas API (montadas en /api)
  views/
    layouts/main.hbs        # layout base: navbar, footer, fuentes, Bootstrap CDN
    partials/               # recipe-card, recipe-form
    auth/                   # register.hbs, login.hbs
    recipes/                # index, show, new, edit
    home.hbs, error.hbs
  public/
    css/main.css            # sistema de diseño "cocina editorial"
prisma/
  schema.prisma             # modelos User y Recipe (relación 1:N)
  migrations/               # migraciones SQL versionadas
prisma.config.ts            # config Prisma 7 (datasource url desde .env)
scripts/smoke-db.ts         # smoke de DB: npx tsx scripts/smoke-db.ts
docs/BRIEF.md               # brief del proyecto y modelos de dominio
AGENTS.md                   # contexto y convenciones para agentes de IA
```

## Estado del proyecto

- ✔ Etapa 1: scaffold Express MVC + Handlebars
- ✔ Etapa 2: Prisma 7 + SQLite, modelos `User` y `Recipe` migrados
- ✔ Etapa 3: autenticación (Argon2id + JWT), CRUD de recetas con vistas y API, diseño propio
- ✔ Etapa 4: validación de datos con Zod (registro, login, recetas)

Próximas etapas posibles: tests, refresh tokens, rate limiting (ver `docs/BRIEF.md`).
