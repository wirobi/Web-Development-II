<p align="center">
  <img src="frontend/public/favicon.svg" alt="Logo de GlobalNews" width="88">
</p>

<h1 align="center">GlobalNews</h1>

<p align="center">
  Sistema web de publicación de noticias con suscripciones, pauta publicitaria, búsqueda por categorías y widgets informativos en tiempo real.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
</p>

---

## Descripción

**GlobalNews** es un portal bilingüe de noticias con control de acceso por roles. Los visitantes pueden buscar y filtrar el contenido. Los lectores eligen un plan, los anunciantes envían pauta con pago simulado y los administradores gestionan noticias y categorías y revisan la publicidad.

Es el proyecto final del curso **Programación en Ambiente Web II (ISW-621)** de la carrera de Ingeniería del Software en la Universidad Técnica Nacional, Sede San Carlos. Integra una API REST en Express con TypeScript estricto, una base de datos relacional en PostgreSQL y una interfaz en React con Tailwind CSS.

---

## Funcionalidades

| Módulo | Qué hace |
| --- | --- |
| **Autenticación** | Registro con plan, contraseñas protegidas con hash bcrypt, sesión en cookie y límite de 20 intentos de inicio de sesión por IP cada 15 minutos. |
| **Idiomas** | El selector ES / EN cambia la interfaz, los formatos y las versiones editoriales disponibles. La elección se guarda en el navegador y los errores de la API siguen el idioma de la petición. La búsqueda consulta ambas versiones, incluidas las palabras clave, y los filtros por categoría conservan sus enlaces al cambiar de idioma. |
| **Planes** | Sin vigencia ni cobro. Free es de solo lectura; Pro permite guardar hasta 10 noticias; Max las guarda sin límite y oculta la sección "Patrocinado". Buscar, filtrar, el mapa y los widgets están en todos los planes. Los paquetes de pauta (Básico, Estándar y Premium) son un catálogo distinto, para anunciantes. |
| **Roles** | Cliente, Cliente Publicitario y Administrador. La API consulta el rol actual en cada solicitud protegida. |
| **Noticias** | Título, contenido, categoría, palabras clave, portada y ubicación en el mapa. El administrador puede elegir el punto con clic o teclado. |
| **Búsqueda y filtros** | Búsqueda por palabras clave y filtro dinámico por categoría. |
| **Administración** | CRUD completo de noticias y categorías, y revisión de las publicaciones de pauta pendientes. |
| **Pauta publicitaria** | El anunciante elige un paquete, prepara una ficha de negocio, anuncio o publirreportaje y registra un pago simulado. Tras aprobarse, el anuncio aparece en *Patrocinado* durante la vigencia del paquete. |
| **Widgets informativos** | Clima (Open-Meteo) y tipo de cambio USD/CRC (open.er-api.com) en la portada, con estados de carga y error que no afectan la navegación. |
| **Manejo de errores** | Validación de entradas y manejo centralizado de respuestas, incluidos conflictos (409) y exceso de intentos de inicio de sesión (429). |

---

## Tecnologías

| Tecnología | Uso en el proyecto |
| --- | --- |
| **TypeScript** | Todo el código del backend y del frontend, en modo estricto. |
| **Node.js + Express 5** | API REST con arquitectura MVC y manejo centralizado de errores. |
| **PostgreSQL + pg** | Base de datos relacional con llaves primarias, foráneas e integridad referencial. |
| **bcrypt** | Hash de contraseñas. |
| **jsonwebtoken + cookie-parser** | JWT de identidad en cookie `HttpOnly`, con `Secure` en producción. |
| **Zod** | Validación de las variables de entorno y de los datos de entrada. |
| **React + React Router** | Interfaz de una sola página con rutas protegidas por rol. |
| **Leaflet + OpenStreetMap** | Mapa con la ubicación de cada noticia. |
| **Tailwind CSS** | Estilos con la paleta y la tipografía de la marca definidas como tokens. |
| **Vite** | Servidor de desarrollo y empaquetado del frontend, con proxy hacia la API. |
| **tsx** y **concurrently** | Desarrollo con recarga automática de la API y el frontend en paralelo. |

---

## Arquitectura

```
ProyectoFinal
 ┣ 📂 api                Entrada de Express para Vercel
 ┣ 📂 backend
 ┃ ┣ 📂 database        Esquema SQL y datos iniciales
 ┃ ┗ 📂 src
 ┃   ┣ 📂 config        Variables de entorno validadas y conexión a PostgreSQL
 ┃   ┣ 📂 routes        Definición de los endpoints
 ┃   ┣ 📂 controllers   Reciben la petición y construyen la respuesta
 ┃   ┣ 📂 models        Consultas SQL a la base de datos
 ┃   ┣ 📂 middlewares   Autenticación, roles, validación y errores
 ┃   ┣ 📂 validators    Esquemas de validación de entradas
 ┃   ┣ 📂 types         Interfaces compartidas del dominio
 ┃   ┣ 📂 utils         Utilidades reutilizables
 ┃   ┣ 📄 app.ts        Configuración de Express
 ┃   ┗ 📄 server.ts     Arranque del servidor
 ┣ 📂 frontend
 ┃ ┗ 📂 src
 ┃   ┣ 📂 api           Cliente HTTP hacia la API
 ┃   ┣ 📂 components    Componentes reutilizables
 ┃   ┣ 📂 layouts       Estructura común (Navbar y Footer)
 ┃   ┣ 📂 pages         Pantallas por ruta
 ┃   ┣ 📂 context       Estado global de la sesión
 ┃   ┣ 📂 hooks         Hooks personalizados
 ┃   ┣ 📂 types         Interfaces de los datos de la API
 ┃   ┗ 📂 assets        Logo e imágenes
 ┣ 📂 docs              Manual PDF y capturas
 ┗ 📄 vercel.json       Compilación y rutas del despliegue
```

### Flujo de datos

```mermaid
flowchart LR
    U[Navegador React] -- /api --> P[Vite local o Vercel en producción]
    P --> R[routes]
    R --> M[middlewares]
    M --> C[controllers]
    C --> Mo[models]
    Mo --> DB[(PostgreSQL)]
    U -- widgets --> EXT[Open-Meteo y open.er-api.com]
```

### Decisiones técnicas

- **MVC por capas:** las rutas solo enlazan URL con controladores, los controladores coordinan y los modelos concentran el SQL. Ninguna capa salta a otra.
- **Un solo origen:** Vite aplica un proxy en desarrollo y Vercel sirve el frontend y la API desde el mismo dominio en producción.
- **Sesión y roles:** el JWT identifica al usuario. PostgreSQL conserva los permisos vigentes y el cupo de login compartido entre instancias.
- **Noticias de portada:** el listado inicial, la tarjeta destacada y los cintillos comparten una respuesta. La búsqueda y los filtros consultan sus resultados por separado.
- **Configuración validada:** si falta una variable de entorno, el servidor no arranca y dice cuál es.
- **TypeScript estricto:** `strict`, `noUncheckedIndexedAccess` y `exactOptionalPropertyTypes` activos y sin `any`.
- **Widgets desde el cliente:** cada widget consulta su API externa desde React, con sus propios estados de carga y error, para que una caída no afecte al resto del sitio.
- **Pago simulado:** el pago de la pauta usa datos ficticios y solo se guardan el monto, el estado y los últimos cuatro dígitos de la tarjeta.
- **Imágenes por URL:** las portadas y los anuncios usan la dirección de una imagen validada, sin subida de archivos.
- **Consultas parametrizadas:** todo el SQL usa parámetros (`$1`, `$2`) para evitar inyección.

---

## Ejecución

Requiere **Node.js 22 o superior** y **PostgreSQL 16 o superior**.

```bash
npm ci
```

Copiar las variables de entorno de ejemplo y completarlas:

```bash
cp backend/.env.example backend/.env
```

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto de la API | `4000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `DB_HOST` / `DB_PORT` | Servidor de PostgreSQL local | Plantilla: `localhost` / `5432` |
| `DB_NAME` | Nombre de la base de datos local | Plantilla: `globalnews` |
| `DB_USER` / `DB_PASSWORD` | Credenciales de PostgreSQL local | Plantilla: `postgres` / *(vacío)* |
| `DATABASE_URL` | URL de PostgreSQL en la nube, con verificación TLS del servidor. Sustituye las variables `DB_*` | Sin valor |
| `JWT_SECRET` | Clave para firmar las sesiones, de al menos 32 caracteres | *(obligatoria)* |
| `JWT_EXPIRES_IN` | Duración de la sesión | `1d` |
| `VITE_WEATHER_CITY`, `VITE_WEATHER_LAT`, `VITE_WEATHER_LON` | Nombre y coordenadas de la localidad del widget de clima | San Carlos, Costa Rica |

Crear la base de datos, el esquema y los datos iniciales:

```bash
createdb -U postgres globalnews
psql -U postgres -d globalnews -f backend/database/schema.sql
psql -U postgres -d globalnews -f backend/database/seed.sql
psql -U postgres -d globalnews -f backend/database/001_english_content.sql
```

`schema.sql` borra y vuelve a crear las tablas, así que se puede ejecutar de nuevo para reiniciar los datos.

Para actualizar una base existente, ejecuta las migraciones `001_english_content.sql` y `002_login_rate_limits.sql` en orden. Conservan los datos actuales. La primera completa traducciones del catálogo inicial y la segunda crea el registro temporal de intentos de inicio de sesión. En Windows, usa `Copy-Item backend/.env.example backend/.env` y ajusta la ruta a `psql.exe` si PostgreSQL no está en el PATH.

### Cuentas de prueba

Las crea `seed.sql`. Las tres comparten la contraseña `Admin123!` (solo para desarrollo).

| Perfil | Correo | Plan |
| --- | --- | --- |
| Administrador | `admin@globalnews.com` | Max |
| Cliente Publicitario | `anunciante@globalnews.com` | Pro |
| Cliente (lector) | `lector@globalnews.com` | Free |

Modo desarrollo, con la API y el frontend en paralelo:

```bash
npm run dev
```

Compilar ambos proyectos y ejecutar solo la API compilada en local:

```bash
npm run build
npm start
```

Con `npm run dev`, el frontend queda en `http://localhost:5173` y la API en `http://localhost:4000`.

### Pruebas de integración

`backend/tests/api.test.ts` recorre la API real contra PostgreSQL con `node:test`. Incluye autenticación, cambios de rol con sesión activa, límite concurrente, CRUD, búsqueda, planes y pauta. Usa una base de pruebas con nombre terminado en `_test` y deja `DATABASE_URL` sin configurar en el entorno y en `backend/.env`.

```bash
createdb -U postgres globalnews_test
psql -U postgres -d globalnews_test -f backend/database/schema.sql
psql -U postgres -d globalnews_test -f backend/database/seed.sql
psql -U postgres -d globalnews_test -f backend/database/001_english_content.sql
DB_NAME=globalnews_test npm test
```

En PowerShell, la última línea es `$env:DB_NAME='globalnews_test'; npm test`.

---

## API

Las respuestas de error incluyen `error.message`. Cuando hay errores de validación, también pueden incluir `error.details` con mensajes por campo.

| Método y ruta | Acceso | Descripción |
| --- | --- | --- |
| `POST /api/auth/register` | Público | Crea una cuenta de Cliente o Publicitario con un plan y abre sesión |
| `POST /api/auth/login` | Público | Inicia sesión. Al exceder el límite devuelve 429 con `Retry-After` |
| `POST /api/auth/logout` | Público | Cierra la sesión |
| `GET /api/auth/me` | Con sesión | Usuario actual |
| `GET /api/plans` | Público | Planes de suscripción |
| `GET /api/saved` | Cliente | Noticias guardadas del lector |
| `PUT /api/saved/:id` | Cliente | Guarda una noticia (403 en Free, 409 al llegar al tope del plan) |
| `DELETE /api/saved/:id` | Cliente | Quita una noticia guardada |
| `GET /api/categories` | Público | Categorías con su cantidad de noticias |
| `POST /api/categories`, `PUT` y `DELETE /api/categories/:id` | Administrador | CRUD de categorías (409 si tiene noticias) |
| `GET /api/news?q=&category=&limit=` | Público | Lista con búsqueda por título, contenido y palabras clave, y filtro por categoría |
| `GET /api/news/:id` | Público | Detalle de una noticia |
| `POST /api/news`, `PUT` y `DELETE /api/news/:id` | Administrador | CRUD de noticias |
| `GET /api/ad-packages` | Público | Paquetes de pauta |
| `POST /api/ads` | Publicitario | Crea el anuncio y su pago en una transacción (estado *pendiente*) |
| `GET /api/ads/mine` | Publicitario | Anuncios propios con su estado |
| `GET /api/ads/pending` | Administrador | Pauta por revisar |
| `PATCH /api/ads/:id/review` | Administrador | Aprueba o rechaza un anuncio pendiente |
| `GET /api/ads/approved` | Público | Pauta aprobada y vigente (sección "Patrocinado") |

---

## Capturas

| Portada con widgets | Selector de ubicación |
| --- | --- |
| ![Portada](docs/capturas-guia/01-portada.jpg) | ![Selector de ubicación](docs/capturas-guia/06-ubicacion-admin.jpg) |

| Panel del anunciante | Revisión de pauta |
| --- | --- |
| ![Paquetes de pauta](docs/capturas-guia/04-panel-anunciante.jpg) | ![Revisión de pauta](docs/capturas-guia/07-revision-editorial.jpg) |

Consulta el [manual de usuario en PDF](docs/Manual-de-usuario-GlobalNews.pdf).

## Comandos

| Script | Acción |
| --- | --- |
| `npm run dev` | API con recarga automática y frontend con Vite en paralelo |
| `npm run build` | Compila la API en `backend/dist/` y el frontend en `frontend/dist/` |
| `npm start` | Ejecuta la API compilada |
| `npm run typecheck` | Verifica los tipos de ambos proyectos (incluidas las pruebas) sin generar archivos |
| `npm test` | Pruebas de integración de la API (requiere `DB_NAME` terminado en `_test`) |
| `npm audit` | Consulta el registro de npm por vulnerabilidades de dependencias |

---

## Despliegue de demostración

La [guía de despliegue](docs/despliegue.md) documenta un proyecto de Vercel Hobby con Neon Free, una base separada con datos ficticios y una cuenta administrativa privada. Inicializa primero tu base siguiendo esa guía. Luego abre [Desplegar GlobalNews en Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwirobi%2FWeb-Development-II%2Ftree%2Fmain%2FProyectoFinal&env=DATABASE_URL,JWT_SECRET&project-name=globalnews) e introduce la conexión y el secreto de sesión de tu instancia.

## Alcance académico

El flujo de pauta registra pagos simulados. Las imágenes se indican mediante URL. Usa datos ficticios para probar la compra de pauta.

---

## Autor

**Wilberth Guillén Aguilar**
Estudiante de Ingeniería del Software, UTN Sede San Carlos
[@WGuillenDev](https://github.com/WGuillenDev)
