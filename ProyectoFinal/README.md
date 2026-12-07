<p align="center">
  <img src="frontend/public/favicon.svg" alt="Globi, la mascota de GlobalNews" width="88">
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

**GlobalNews** es un portal de noticias con interfaz en español e inglés con control de acceso por roles. Los visitantes pueden buscar y filtrar el contenido. Los lectores eligen un plan, los anunciantes envían pauta con pago simulado y los administradores gestionan noticias y categorías y revisan la publicidad.

Es el proyecto final del curso **Programación en Ambiente Web II (ISW-621)** de la carrera de Ingeniería del Software en la Universidad Técnica Nacional, Sede San Carlos. Integra una API REST en Express con TypeScript estricto, una base de datos relacional en PostgreSQL y una interfaz en React con Tailwind CSS.

---

## Dale un vistazo al proyecto

Puedes ver nuestro proyecto aquí: <https://globalnews-wirobi.vercel.app/>

Para probar los perfiles de lector y anunciante, usa las cuentas de la sección [Cuentas de prueba](#cuentas-de-prueba).

---

## Funcionalidades

| Módulo | Qué hace |
| --- | --- |
| **Autenticación** | Registro de lector con plan y registro de anunciante aparte, contraseñas protegidas con hash bcrypt, sesión en cookie y límite de 20 intentos de inicio de sesión por IP cada 15 minutos. |
| **Idiomas** | Los visitantes cambian la interfaz con el selector ES / EN y su elección se guarda en el navegador. Quien se registra elige el idioma de su cuenta, que se aplica en cada inicio de sesión y se cambia en *Ajustes de cuenta*; a los usuarios con sesión no se les muestra el selector. Las noticias, categorías y pautas se publican en una sola versión y se muestran en el idioma en que se escribieron. Los errores de la API siguen el idioma de la petición. |
| **Planes** | Solo para lectores. Free es de solo lectura; Pro permite guardar hasta 10 noticias; Max las guarda sin límite y oculta la sección "Patrocinado". Pro y Max se pagan con un pago simulado al registrarse o al mejorar el plan, con comprobante e historial de pagos. Bajar de plan es inmediato, sin reembolso, y se bloquea (409) si las noticias guardadas no caben en el nuevo plan. Buscar, filtrar, el mapa y los widgets están en todos los planes. |
| **Roles** | Cliente, Cliente Publicitario y Administrador. La API consulta el rol actual en cada solicitud protegida. |
| **Noticias** | Título, contenido, categoría, palabras clave, portada y ubicación en el mapa. El administrador puede elegir el punto con clic o teclado. |
| **Búsqueda y filtros** | Búsqueda por palabras clave y filtro dinámico por categoría. |
| **Administración** | CRUD completo de noticias y categorías, y revisión de las publicaciones de pauta pendientes. |
| **Pauta publicitaria** | El anunciante elige un paquete, prepara una ficha de negocio, anuncio o publirreportaje y registra un pago simulado. Tras aprobarse, el anuncio aparece en *Patrocinado* durante la vigencia del paquete; si se rechaza, el pago se marca como reembolsado. Los anunciantes no tienen plan de suscripción. |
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
```

`schema.sql` borra y vuelve a crear las tablas, así que se puede ejecutar de nuevo para reiniciar los datos.

Para actualizar una base existente, ejecuta las migraciones `002_login_rate_limits.sql`, `003_user_language.sql`, `004_user_plan.sql` y `005_subscription_payments.sql` en orden (la `001` solo aplica a bases creadas antes de que el contenido dejara de traducirse). Conservan los datos actuales. La segunda crea el registro temporal de intentos de inicio de sesión, la tercera añade el idioma de cada cuenta, la cuarta permite al rol de producción actualizar el plan del lector y la quinta crea el historial de pagos de suscripción, el estado *reembolsado* de la pauta y deja sin plan a anunciantes y administradores. En Windows, usa `Copy-Item backend/.env.example backend/.env` y ajusta la ruta a `psql.exe` si PostgreSQL no está en el PATH.

### Cuentas de prueba

`seed.sql` crea tres cuentas para probar cada perfil en tu entorno local. Comparten la contraseña `Admin123!`, que es solo para desarrollo: no la uses en ningún otro servicio.

| Perfil | Correo | Plan |
| --- | --- | --- |
| Administrador | `admin@globalnews.com` | Sin plan |
| Cliente Publicitario | `anunciante@globalnews.com` | Sin plan (paga cada paquete) |
| Cliente (lector) | `lector@globalnews.com` | Free |

En la [demostración publicada](https://globalnews-wirobi.vercel.app/) puedes entrar con las cuentas de **Cliente (lector)** y **Cliente Publicitario** de la tabla, con la misma contraseña. La cuenta de administrador no es pública, para que nadie modifique el contenido de la demostración; para ver ese perfil, ejecuta el proyecto en local o consulta las capturas del [manual de usuario](docs/Manual-de-usuario-GlobalNews.pdf). En tu propia instancia, crea el administrador con tu contraseña como indica la [guía de despliegue](docs/despliegue.md).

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

`backend/tests/api.test.ts` recorre la API real contra PostgreSQL con `node:test`. Incluye autenticación, cambios de rol con sesión activa, límite concurrente, CRUD, búsqueda, planes con pago simulado, cambio de plan y pauta con reembolso (35 pruebas). Usa una base de pruebas con nombre terminado en `_test` y deja `DATABASE_URL` sin configurar en el entorno y en `backend/.env`.

```bash
createdb -U postgres globalnews_test
psql -U postgres -d globalnews_test -f backend/database/schema.sql
psql -U postgres -d globalnews_test -f backend/database/seed.sql
DB_NAME=globalnews_test npm test
```

En PowerShell, la última línea es `$env:DB_NAME='globalnews_test'; npm test`.

### Comandos

| Script | Acción |
| --- | --- |
| `npm run dev` | API con recarga automática y frontend con Vite en paralelo |
| `npm run build` | Compila la API en `backend/dist/` y el frontend en `frontend/dist/` |
| `npm start` | Ejecuta la API compilada |
| `npm run typecheck` | Verifica los tipos de ambos proyectos (incluidas las pruebas) sin generar archivos |
| `npm test` | Pruebas de integración de la API (requiere `DB_NAME` terminado en `_test`) |
| `npm audit` | Consulta el registro de npm por vulnerabilidades de dependencias |

---

### API del proyecto

Las respuestas de error incluyen `error.message`. Cuando hay errores de validación, también pueden incluir `error.details` con mensajes por campo.

| Método y ruta | Acceso | Descripción |
| --- | --- | --- |
| `POST /api/auth/register` | Público | Crea una cuenta de Cliente (con plan; Pro y Max exigen tarjeta y registran el pago en la misma transacción) o de Publicitario (sin plan) y abre sesión |
| `POST /api/auth/login` | Público | Inicia sesión. Al exceder el límite devuelve 429 con `Retry-After` |
| `POST /api/auth/logout` | Público | Cierra la sesión |
| `GET /api/auth/me` | Con sesión | Usuario actual |
| `PATCH /api/auth/language` | Con sesión | Guarda el idioma de la cuenta (`es` o `en`) |
| `PATCH /api/auth/plan` | Cliente | Cambia el plan del lector. Mejorar exige tarjeta y registra el pago; responde 409 si sus noticias guardadas no caben en el nuevo plan |
| `GET /api/auth/payments` | Cliente | Historial de pagos de la suscripción (solo últimos 4 dígitos) |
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
| `PATCH /api/ads/:id/review` | Administrador | Aprueba o rechaza un anuncio pendiente; al rechazar, el pago queda reembolsado |
| `GET /api/ads/approved` | Público | Pauta aprobada y vigente (sección "Patrocinado") |

---

## Estado del proyecto

**Terminado.** El portal incluye los flujos de lectura, publicación de noticias y revisión de pauta con pago simulado.

Para alojar tu propia instancia, sigue la [guía de despliegue en Vercel con PostgreSQL](docs/despliegue.md).

[Manual de usuario en PDF](docs/Manual-de-usuario-GlobalNews.pdf)

---

## Autor

**Wilberth Guillén Aguilar**

Estudiante de Ingeniería del Software, UTN Sede San Carlos

[@wirobi](https://github.com/wirobi)
