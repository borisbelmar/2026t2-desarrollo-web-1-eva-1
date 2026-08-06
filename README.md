# Recetario Digital

Aplicación web para guardar recetas de cocina en la nube: cada usuario puede publicar recetas y ver las de otros usuarios.

Proyecto académico — IPSS, Desarrollo Web 1 (2026 T2, Evaluación 1).

## Stack

- **Node.js + TypeScript** con **Express 5**, patrón MVC
- Vistas **Handlebars** (`express-handlebars`, archivos `.hbs`)
- **Bootstrap 5** vía CDN
- `tsx` para desarrollo, `tsc` para build de producción

## Requisitos

- Node.js 18+

## Instalación

```bash
npm install
```

## Uso

```bash
npm run dev      # desarrollo con recarga automática (tsx watch)
npm run build    # compila a dist/ (incluye vistas .hbs)
npm start        # producción: node dist/index.js
```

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
  controllers/              # handlers (req, res)
  routes/
    index.ts                # rutas de vista (root)
    api.ts                  # rutas API (montadas en /api)
  views/
    layouts/main.hbs        # layout base con Bootstrap CDN
    home.hbs                # vista home
docs/BRIEF.md               # brief del proyecto y modelos de dominio
AGENTS.md                   # contexto y convenciones para agentes de IA
```

## Estado del proyecto

Etapa 1 (scaffold) completa. Próximas etapas: modelos `User` y `Recipe`, persistencia, autenticación y CRUD de recetas (ver `docs/BRIEF.md`).
