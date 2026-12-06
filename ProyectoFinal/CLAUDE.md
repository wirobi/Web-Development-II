# GlobalNews

Portal de noticias con roles (Cliente, Cliente Publicitario, Administrador), suscripciones (planes Free, Pro y Max), pauta publicitaria con revisión, CRUD de noticias y categorías, búsqueda y filtros, mapa por noticia y widgets de APIs externas.

## Stack

- **Backend:** Node.js 22+, Express 5, TypeScript estricto, PostgreSQL con `pg`, bcrypt, JWT en cookie `httpOnly`, Zod.
- **Frontend:** React 19, React Router, Tailwind CSS 4, Vite, Leaflet (mapas).
- Monorepo con npm workspaces: `backend/` y `frontend/`.

## Comandos

Desde la raíz de `ProyectoFinal/`:

| Comando | Acción |
| --- | --- |
| `npm run dev` | API (puerto 4000) y frontend (puerto 5173) en paralelo |
| `npm run build` | Compila ambos proyectos |
| `npm start` | Ejecuta la API compilada |
| `npm run typecheck` | Verifica tipos sin emitir |

Variables de entorno en `backend/.env` (plantilla en `backend/.env.example`). Esquema SQL en `backend/database/`.

## Arquitectura (MVC)

Flujo de una petición: `routes → middlewares → controllers → models → PostgreSQL`.

- `routes/`: solo asocian método y URL con middlewares y controladores. Sin lógica.
- `controllers/`: leen la petición ya validada, llaman a los modelos y responden. Sin SQL.
- `models/`: todo el SQL, siempre parametrizado (`$1`, `$2`). Devuelven tipos del dominio.
- `middlewares/`: autenticación, autorización por rol, validación con Zod, 404 y manejador de errores.
- `validators/`: esquemas Zod de cada entrada (body, params, query).
- `utils/`: piezas reutilizables, como la clase de error HTTP.
- `config/`: `env.ts` valida las variables al arrancar; `db.ts` expone el `Pool`.

Los widgets de APIs externas (clima y tipo de cambio) se consultan desde componentes de React, con estados de carga y error.

En el frontend: `api/` (llamadas HTTP), `pages/` (una por ruta), `components/` (reutilizables), `layouts/` (Navbar y Footer), `context/` (sesión), `hooks/`, `types/`.

## Estándares

- TypeScript estricto. Prohibido `any`; usar `unknown` y estrechar el tipo.
- Los errores se lanzan con una clase de error HTTP y los maneja un solo middleware. Códigos: 400 entrada inválida, 401 sin sesión, 403 rol sin permiso, 404 no existe, 409 conflicto, 500 inesperado. Nunca se expone el detalle interno de un 500.
- Express 5 propaga las promesas rechazadas al manejador de errores: no envolver controladores en `try/catch` solo para reenviar el error.
- Toda entrada del usuario se valida en el servidor, aunque el frontend también valide.
- El pago de la pauta es simulado: nunca se guarda la tarjeta completa, solo los últimos 4 dígitos.
- Las imágenes de noticias y anuncios se referencian por URL `http/https` validada.
- Las contraseñas se guardan solo como hash de bcrypt y nunca se devuelven en una respuesta.
- Ninguna credencial ni secreto en el código: solo en `.env`.
- Integridad referencial en la base de datos: llaves foráneas con su regla `ON DELETE` explícita.

## Convenciones de código

- Archivos: `camelCase` con sufijo de capa en el backend (`newsController.ts`, `newsModel.ts`, `newsRoutes.ts`); componentes y páginas de React en `PascalCase.tsx`.
- Imports relativos con extensión `.js` en el backend (NodeNext).
- Interfaces para entidades (`User`, `News`, `Category`); tipos unión para estados y roles.
- Tablas y columnas de la base de datos en `snake_case`; en TypeScript, `camelCase`.
- Comentarios breves en español, solo en funciones complejas o decisiones no evidentes.
- Interfaz en español. Estilos con las utilidades de Tailwind y los tokens definidos en `frontend/src/index.css`.

## Git

- Conventional Commits en inglés, una línea: `type(proyectofinal): description`.
- Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `chore`, `test`.
- Commits atómicos: un cambio real y coherente por commit.
- No se versionan `.env`, `node_modules/`, `dist/`, `plans/`, `CLAUDE.local.md` ni el enunciado del curso.
