# Diseño y correspondencia Figma, React y Tailwind

Archivo de diseño: **Proyecto Final Web II** (Figma). Páginas: Fundamentos, Componentes, Pantallas y Flujo de pago y cuenta (planes, registro con pago, comprobante, Ajustes de cuenta, cambio de plan con historial, registro de anunciante y rechazo de pauta con reembolso).

## Identidad

| Elemento | Valor |
| --- | --- |
| Marca | GlobalNews, globo en la "O", azul marino y celeste |
| Tipografía de títulos | Newsreader (500 a 700) |
| Tipografía de texto | Inter (400 a 800) |
| Color de marca | Azul Meridiano `#1D4ED8`; fuerte `#1E3A8A`; cielo `#1596DC` |
| Acento | Rojo Titular `#C8341A`, solo para "Último minuto" |
| Modo | Claro y oscuro (`data-theme="dark"` en `<html>`) |

Los tokens viven en `frontend/src/index.css` (variables `--gn-*` y `@theme` de Tailwind). Los nombres de Figma se traducen así:

| Variable de Figma | Variable CSS | Utilidad de Tailwind |
| --- | --- | --- |
| `bg/page` | `--gn-bg-page` | `bg-page` |
| `bg/surface` | `--gn-bg-surface` | `bg-surface` |
| `bg/brand-soft` | `--gn-bg-brand-soft` | `bg-brand-soft` |
| `text/primary` | `--gn-text-primary` | `text-ink` |
| `text/secondary` | `--gn-text-secondary` | `text-ink-soft` |
| `text/on-brand` | `--gn-text-on-brand` | `text-on-brand` |
| `border/default` | `--gn-border` | `border-line` (tarjetas y divisores) |
| `border/input` | `--gn-border-input` | `border-line-input` (contorno de campos, contraste de 3:1 o más) |
| `brand/primary` | `--gn-brand` | `bg-brand`, `text-brand` |
| `brand/strong` | `--gn-brand-strong` | `bg-brand-strong` |
| `brand/sky` | `--gn-brand-sky` | `text-sky` |
| `accent/default` | `--gn-accent` | `bg-accent`, `text-accent` |
| `state/success`, `-bg` | `--gn-success`, `--gn-success-bg` | `text-success`, `bg-success-bg` |
| `state/warning`, `-bg` | `--gn-warning`, `--gn-warning-bg` | `text-warning`, `bg-warning-bg` |
| `state/error`, `-bg` | `--gn-error`, `--gn-error-bg` | `text-danger`, `bg-danger-bg` |
| `state/info`, `-bg` | `--gn-info`, `--gn-info-bg` | `text-info`, `bg-info-bg` |
| `category/<nombre>`, `-bg` | `--gn-cat-<nombre>`, `-bg` | `text-cat-<nombre>`, `bg-cat-<nombre>-bg` |

| `hero/from`, `hero/to` | `--gn-hero-from`, `--gn-hero-to` | `from-hero-from to-hero-to` (degradado del banner) |
| `hero/on` | `--gn-hero-on` | `text-hero-on` |
| `hero/tile-blue` | `--gn-hero-tile` | `bg-hero-tile` (widget del clima) |
| `hero/breaking` | `--gn-hero-breaking` | `bg-hero-breaking` (tarjeta Último minuto) |

Categorías: `politica`, `economia`, `deportes`, `cultura`, `tecnologia`, `ambiente`.
Espaciado: escala de 4 px (`xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24, `2xl` 32, `3xl` 48, `4xl` 64), equivalente a `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`.
Radios: `sm` 6, `md` 8, `lg` 12, `xl` 16 (`rounded-sm` a `rounded-xl`).

## Banner del Inicio

Banner oscuro con degradado azul marino (`bg-linear-to-r from-hero-from to-hero-to`, `rounded-2xl`, `p-10`), título y buscador, la tarjeta carmesí "Último minuto" (la noticia más reciente) y dos widgets: clima en azul eléctrico y tipo de cambio en vidrio translúcido (`bg-white/15 border border-white/25`). En móvil el banner solo lleva título y buscador; la tarjeta y el widget van debajo.

## Componentes de Figma a React

| Componente de Figma | Archivo de React | Notas |
| --- | --- | --- |
| Logo/Completo, Logo/Isotipo | `src/assets/logo-completo.svg`, `logo-isotipo.svg`, `public/favicon.svg` | Exportados en SVG |
| Navbar (Visitante, Sesion) | `layouts/Navbar.tsx` | Con sesión agrega "Mi panel" (lleva a `/admin/noticias` o `/anunciante` según el rol) y un avatar con iniciales. Enlace activo en `brand` y seminegrita (`aria-current="page"`) |
| Footer | `layouts/Footer.tsx` | |
| Button (Primary, Secondary, Ghost, Danger) | `components/Button.tsx` | Prop `variant`; altura mínima de 44 px. Danger es de contorno rojo; el rojo sólido solo se usa en el botón que confirma el diálogo |
| Badge (Categoria, UltimoMinuto, Pendiente, Aprobada, Rechazada, 6 categorías) | `components/Badge.tsx` | Prop `tone` o `category` |
| Alert (Info, Exito, Aviso, Error) | `components/Alert.tsx` | `role="alert"` en error |
| Input (Default, Error) | `components/Field.tsx` | Etiqueta visible, error bajo el campo, `aria-describedby` |
| NewsCard | `components/NewsCard.tsx` | Imagen por URL, categoría, ubicación |
| Widget (Clima, Cambio, Cargando, Error) | `components/WeatherWidget.tsx`, `ExchangeWidget.tsx` | Estados de carga y error propios |

## Pantallas de Figma a rutas

| Pantalla | Página de React | Ruta | Acceso |
| --- | --- | --- | --- |
| Inicio (escritorio, móvil y oscuro) | `pages/HomePage.tsx` | `/` | Público |
| Detalle de noticia | `pages/NewsDetailPage.tsx` | `/noticias/:id` | Público |
| Login | `pages/LoginPage.tsx` | `/login` | Público |
| Planes | `pages/PlansPage.tsx` | `/planes` | Público |
| Registro de lector | `pages/RegisterPage.tsx` | `/registro` y `/registro?plan=<id>` | Público |
| Registro de anunciante | `pages/AdvertiserRegisterPage.tsx` | `/registro/anunciante` | Público |
| Ajustes de cuenta | `pages/AccountPage.tsx` | `/cuenta` | Con sesión (los tres roles) |
| Admin · Noticias | `pages/admin/AdminNewsPage.tsx` | `/admin/noticias` | Administrador |
| Admin · Nueva noticia | `pages/admin/NewsFormPage.tsx` | `/admin/noticias/nueva` y `/:id/editar` | Administrador |
| Admin · Categorías | `pages/admin/AdminCategoriesPage.tsx` | `/admin/categorias` | Administrador |
| Admin · Pauta pendiente | `pages/admin/AdminAdsPage.tsx` | `/admin/pauta` | Administrador |
| Anunciante · Pauta | `pages/AdvertiserPage.tsx` | `/anunciante` | Cliente Publicitario |
| Diálogo de confirmación | `components/ConfirmDialog.tsx` | Elemento `<dialog>`, foco inicial en Cancelar, Esc cierra |
| Estados de interfaz | `components/EmptyState.tsx`, `Skeleton.tsx`, `ErrorSummary.tsx`, `pages/ForbiddenPage.tsx`, `NotFoundPage.tsx` | 403 y 404 | |

## Flujos por rol

- **Visitante:** Inicio, búsqueda y filtro, detalle, Planes, Registrarse (Free) o Login.
- **Cliente:** Login, Inicio, detalle con mapa, Guardadas y Ajustes de cuenta con su plan.
- **Anunciante:** Login, Publicar anuncio, paquete, pago simulado, "Mis anuncios" con estado.
- **Administrador:** Login, noticias (CRUD), categorías, revisión de pauta.
- Sin sesión (401) se redirige a Login y se vuelve a la ruta pedida; con otro rol (403) se muestra "No tienes permiso".
- Registro: "Planes" sirve para comparar y "Registrarse" para actuar. "Planes" lleva a `/planes` (`pages/PlansPage.tsx`), con las tarjetas Free, Pro y Max y la tabla comparativa; al elegir un plan se pasa a `/registro?plan=<id>`. "Registrarse" (navbar), "Crear cuenta" (footer) y "Regístrate" (Login) llevan a `/registro` sin plan, que usa Free y deja el enlace "Cambiar" para ir a los planes de pago. Free tiene dos pasos (Plan y Cuenta); Pro y Max agregan el paso Pago (`components/SignupSteps.tsx`). Un `?plan` que no existe redirige a `/planes`. El anunciante se registra en `/registro/anunciante`, sin plan. Con sesión, "Planes" desaparece de la navbar y el footer: el lector gestiona su plan desde "Ajustes de cuenta" (`/cuenta`, `pages/AccountPage.tsx`) con "Gestionar plan". Mejorar se paga en línea; bajar es inmediato y sin reembolso, y responde 409 si el lector tiene más noticias guardadas de las que permite el nuevo plan. Otros roles que entren a `/planes` vuelven a su panel.

## Responsive

Mobile first con los puntos de corte de Tailwind: base (390 px), `md` (768 px, dos columnas de noticias) y `lg` (1024 px o más, tres columnas y barra completa). Contenedor máximo de `max-w-7xl`. En móvil la navbar se colapsa a un menú.

## Accesibilidad

- Contraste AA verificado en claro y oscuro (texto 4.5:1; categorías 4.55:1 o más en claro y 6.16:1 en oscuro).
- Botones y campos de 44 px o más de alto; ningún texto menor a 12 px.
- Etiquetas visibles; errores bajo el campo y resumen de errores con foco al enviar.
- El color nunca es el único indicador: los estados llevan texto.
- Foco visible con `:focus-visible` (anillo de 2 px en `brand`, ya definido en `index.css`) y `prefers-reduced-motion` respetado.
- Contorno de los campos con `border/input` (3.46:1 en claro y 3.64:1 en oscuro).
- Las acciones destructivas piden confirmación en un diálogo.
- Texto blanco sobre el carmesí 5.3:1, sobre el azul eléctrico 5.17:1 y sobre el banner 10:1 o más.
