# Recetario Digital

Aplicación web para guardar recetas de cocina en la nube: cada usuario puede publicar recetas y ver las de otros usuarios.

Proyecto académico — IPSS, Desarrollo Web 1 (2026 T2, Evaluación 1).

## Stack

- **Node.js + TypeScript** con **Express 5**, patrón MVC
- Vistas **Handlebars** (`express-handlebars`, archivos `.hbs`)
- **Bootstrap 5** vía CDN
- **Prisma 7 + SQLite** (driver adapter `better-sqlite3`) para persistencia
- `tsx` para desarrollo, `tsc` para build de producción

## Requisitos

- Node.js 18+

## Instalación

```bash
npm install
cp .env.example .env   # o crear .env con: DATABASE_URL="file:./dev.db"
npx prisma generate    # genera el client en src/generated/prisma
npx prisma migrate dev # crea dev.db y aplica migraciones
```

## Uso

```bash
npm run dev      # desarrollo con recarga automática (tsx watch)
npm run build    # compila a dist/ (incluye vistas .hbs)
npm start        # producción: node dist/index.js
```

Base de datos (Prisma):

```bash
npm run db:migrate   # prisma migrate dev: aplica migraciones y regenera client
npm run db:generate  # prisma generate: solo regenera el client
npm run db:studio    # prisma studio: UI para explorar/editar datos
```

> La URL de SQLite (`DATABASE_URL`) se resuelve relativa al directorio desde donde se ejecuta el comando: correr siempre desde la raíz del repo.

El servidor escucha en `http://localhost:3000` (configurable con la variable de entorno `PORT`).

## Endpoints

| Método | Ruta          | Descripción                        |
|--------|---------------|------------------------------------|
| GET    | `/`           | Vista home (HTML)                  |
| GET    | `/api/health` | Health check → `{ "status": "ok" }` |

Convención: las rutas de vista viven en la raíz y las de API detrás de `/api`.

## Estructura

```
src/
  index.ts                  # bootstrap del servidor (PORT, listen)
  app.ts                    # app Express: engine .hbs, middlewares, routers
  db.ts                     # singleton PrismaClient (adapter better-sqlite3)
  generated/prisma/         # client generado (gitignored, vía prisma generate)
  controllers/              # handlers (req, res)
  routes/
    index.ts                # rutas de vista (root)
    api.ts                  # rutas API (montadas en /api)
  views/
    layouts/main.hbs        # layout base con Bootstrap CDN
    home.hbs                # vista home
prisma/
  schema.prisma             # modelos User y Recipe (relación 1:N)
  migrations/               # migraciones SQL versionadas
prisma.config.ts            # config Prisma 7 (datasource url desde .env)
scripts/smoke-db.ts         # smoke de DB: npx tsx scripts/smoke-db.ts
docs/BRIEF.md               # brief del proyecto y modelos de dominio
AGENTS.md                   # contexto y convenciones para agentes de IA
```

## Estado del proyecto

Etapa 2 (persistencia) completa: Prisma 7 + SQLite con modelos `User` y `Recipe` migrados. Próximas etapas: autenticación y CRUD de recetas (ver `docs/BRIEF.md`).
