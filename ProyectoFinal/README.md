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

**GlobalNews** es un portal de noticias con control de acceso por roles. Los lectores se suscriben a uno de tres planes y consultan las noticias por categoría o por palabras clave; los anunciantes contratan un paquete de pauta, cargan su contenido y lo pagan en línea; y los administradores gestionan el catálogo completo de noticias y categorías y aprueban la publicidad antes de que se difunda.

Es el proyecto final del curso **Programación en Ambiente Web II (ISW-621)** de la carrera de Ingeniería del Software en la Universidad Técnica Nacional, Sede San Carlos. Integra una API REST en Express con TypeScript estricto, una base de datos relacional en PostgreSQL y una interfaz en React con Tailwind CSS.

---

## Funcionalidades

| Módulo | Qué hace |
| --- | --- |
| **Autenticación** | Registro con elección de uno de tres planes de suscripción (Free, Pro y Max) e inicio de sesión con contraseñas cifradas con bcrypt. |
| **Roles** | Cliente, Cliente Publicitario y Administrador (este último solo se crea con los datos iniciales), con rutas restringidas según el rol tanto en la API como en la interfaz. |
| **Noticias** | Cada noticia tiene título, contenido, portada, categoría principal, palabras clave y ubicación en un mapa. |
| **Búsqueda y filtros** | Búsqueda por palabras clave y filtro dinámico por categoría. |
| **Administración** | CRUD completo de noticias y categorías, y revisión de las publicaciones de pauta pendientes. |
| **Pauta publicitaria** | El anunciante elige un paquete, carga una ficha de negocio, un anuncio de producto o un publirreportaje y paga en línea. Queda en estado *Pendiente de revisión* hasta su aprobación y luego se muestra en la sección "Patrocinado" de la portada. El pago es simulado. |
| **Widgets informativos** | Clima (Open-Meteo) y tipo de cambio USD/CRC (open.er-api.com) en la portada, con estados de carga y error que no afectan la navegación. |
| **Manejo de errores** | Validación estricta de entradas y respuestas con los códigos HTTP adecuados (400, 401, 403, 404, 500) sin caídas del servidor. |

---

## Tecnologías

| Tecnología | Uso en el proyecto |
| --- | --- |
| **TypeScript** | Todo el código del backend y del frontend, en modo estricto. |
| **Node.js + Express 5** | API REST con arquitectura MVC y manejo centralizado de errores. |
| **PostgreSQL + pg** | Base de datos relacional con llaves primarias, foráneas e integridad referencial. |
| **bcrypt** | Cifrado de contraseñas. |
| **jsonwebtoken + cookie-parser** | Sesión con JWT en una cookie `httpOnly`. |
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
 ┗ 📂 docs              Manual de usuario y capturas
```

### Flujo de datos

```mermaid
flowchart LR
    U[Navegador React] -- /api --> P[Proxy de Vite]
    P --> R[routes]
    R --> M[middlewares]
    M --> C[controllers]
    C --> Mo[models]
    Mo --> DB[(PostgreSQL)]
    U -- widgets --> EXT[Open-Meteo y open.er-api.com]
```

### Decisiones técnicas

- **MVC por capas:** las rutas solo enlazan URL con controladores, los controladores coordinan y los modelos concentran el SQL. Ninguna capa salta a otra.
- **Un solo origen en desarrollo:** Vite reenvía `/api` al backend, así la cookie de sesión funciona sin configurar CORS.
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
npm install
```

Copiar las variables de entorno de ejemplo y completarlas:

```bash
cp backend/.env.example backend/.env
```

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto de la API | `4000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `DB_HOST` / `DB_PORT` | Servidor de PostgreSQL | `localhost` / `5432` |
| `DB_NAME` | Nombre de la base de datos | `globalnews` |
| `DB_USER` / `DB_PASSWORD` | Credenciales de PostgreSQL | `postgres` / *(vacío)* |
| `JWT_SECRET` | Clave para firmar las sesiones, de al menos 32 caracteres | *(obligatoria)* |
| `JWT_EXPIRES_IN` | Duración de la sesión | `1d` |

Crear la base de datos y cargar el esquema:

```bash
createdb -U postgres globalnews
psql -U postgres -d globalnews -f backend/database/schema.sql
```

Modo desarrollo, con la API y el frontend en paralelo:

```bash
npm run dev
```

Compilar y ejecutar en producción:

```bash
npm run build
npm start
```

El frontend queda en `http://localhost:5173` y la API en `http://localhost:4000`.

| Script | Acción |
| --- | --- |
| `npm run dev` | API con recarga automática y frontend con Vite en paralelo |
| `npm run build` | Compila la API en `backend/dist/` y el frontend en `frontend/dist/` |
| `npm start` | Ejecuta la API compilada |
| `npm run typecheck` | Verifica los tipos de ambos proyectos sin generar archivos |

---

## Estado del proyecto

```
🟡 En desarrollo
```

- [x] Inicialización, arquitectura MVC y configuración
- [ ] Identidad visual y diseño de la interfaz
- [ ] Base de datos relacional
- [ ] Autenticación, planes y roles
- [ ] CRUD de noticias y categorías, búsqueda y filtros
- [ ] Pauta publicitaria con revisión
- [ ] Widgets de APIs externas
- [ ] Interfaz completa en React
- [ ] Manual de usuario y documentación final

---

## Autor

**Wilberth Guillén Aguilar**
Estudiante de Ingeniería del Software, UTN Sede San Carlos
[@WGuillenDev](https://github.com/WGuillenDev)
