# Despliegue de GlobalNews

La demostración académica usa un proyecto personal en Vercel Hobby y una base PostgreSQL en Neon Free. Vercel sirve los archivos de Vite y dirige `/api` a una función Node.js que exporta la aplicación Express. El navegador usa el mismo dominio para ambas partes y envía la cookie de sesión a la API.

Documentación oficial: [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite), [configuración del proyecto](https://vercel.com/docs/project-configuration/vercel-json), [plan Hobby](https://vercel.com/docs/plans/hobby), [planes de Neon](https://neon.com/docs/introduction/plans), [conexiones agrupadas](https://neon.com/docs/connect/connection-pooling) y [conexión TLS](https://neon.com/docs/connect/connect-securely).

## 1. Preparar Neon

1. Entre a su cuenta de Neon y cree un proyecto en el plan **Free** para la demostración. Seleccione la región de Virginia (AWS `us-east-1`) si está disponible, para acercar la base a `iad1` en Vercel.
2. Dentro del proyecto, cree una base vacía llamada `globalnews_demo`. En **Connect**, elija esa base y el rol propietario. Desactive el selector de conexión agrupada para obtener la URL directa.
3. Desde el directorio `ProyectoFinal`, cree un archivo privado `.env.deploy` con los siguientes nombres. Introduzca la URL directa, un correo administrativo de demostración y una contraseña única de 16 a 72 bytes generada con un gestor de contraseñas.

   ```dotenv
   DEMO_DATABASE_URL=
   DEMO_ADMIN_EMAIL=
   DEMO_ADMIN_PASSWORD=
   ```

4. Ejecute la inicialización una vez. El script exige una base nueva llamada `globalnews_demo`, crea el catálogo ficticio y guarda el hash de la contraseña administrativa.

   ```bash
   npm ci
   node --env-file=.env.deploy backend/scripts/bootstrapDemo.mjs
   ```

   Si la base ya existía antes de esta versión, aplique en orden las migraciones `003_user_language.sql`, `004_user_plan.sql` y `005_subscription_payments.sql` de `backend/database/` con el rol propietario. Las tres se pueden repetir sin efectos.

5. Cree un rol de conexión `globalnews_app` para Vercel desde una sesión `psql` conectada como propietario. `\password` pide el secreto en la terminal y evita escribirlo en el historial SQL. Use una contraseña distinta de la administrativa del portal.

   ```sql
   CREATE ROLE globalnews_app LOGIN;
   \password globalnews_app
   GRANT CONNECT ON DATABASE globalnews_demo TO globalnews_app;
   GRANT USAGE ON SCHEMA public TO globalnews_app;
   GRANT SELECT ON ALL TABLES IN SCHEMA public TO globalnews_app;
   GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO globalnews_app;
   GRANT INSERT ON users, payments, subscription_payments TO globalnews_app;
   GRANT UPDATE (status) ON payments TO globalnews_app;
   GRANT UPDATE (language, plan_id) ON users TO globalnews_app;
   GRANT INSERT, UPDATE, DELETE ON categories, news, keywords, news_keywords, saved_news, ads, login_rate_limits TO globalnews_app;
   ```

6. Obtenga la URL **pooled** para `globalnews_app` y `globalnews_demo`. Si el rol creado por SQL no aparece en **Connect**, copie la plantilla de la URL agrupada y sustituya localmente el usuario y la contraseña por los de ese rol. Los caracteres reservados de la contraseña se codifican para URL. Conserve la URL en su gestor de secretos.

## 2. Preparar Vercel

1. En su cuenta personal, compruebe que el espacio usa **Hobby**. Si importa desde GitHub, seleccione el repositorio y el directorio raíz **ProyectoFinal**. El repositorio debe contener la versión final antes del primer despliegue. Si prefiere la CLI, trabaje desde `ProyectoFinal` y use `npx vercel login` y `npx vercel link` para enlazar el proyecto.
2. Compare la pantalla de configuración con `vercel.json`. El preset es Vite, la compilación usa `npm run build` y la salida estática es `frontend/dist`. Seleccione Node.js 24 en el proyecto.
3. En **Environment Variables → Production**, agregue estas variables como secretos del servidor.

   | Variable | Valor |
   | --- | --- |
   | `DATABASE_URL` | URL agrupada de `globalnews_app` para `globalnews_demo` |
   | `JWT_SECRET` | Secreto aleatorio propio de producción, con al menos 32 caracteres |
   | `JWT_EXPIRES_IN` | `1d` |

   Puede generar el secreto en su terminal con `node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('base64url'))"`. Guárdelo en Vercel. Las variables opcionales `VITE_WEATHER_*` son públicas y solo ajustan el widget.

4. Seleccione **Deploy** o `npx vercel deploy --prod` desde el proyecto enlazado. Configure los entornos de vista previa con su propia base y sus propios secretos si decide habilitarlos.

## 3. Verificar el dominio publicado

1. Abra la portada y compruebe que `/api/health` responda JSON en el mismo dominio. Recargue directamente el detalle de una noticia, el registro y una ruta privada.
2. Como visitante, compruebe idioma, filtros, búsqueda, mapa, clima y tipo de cambio. Si una API externa falla, verifique su mensaje y el botón de reintento.
3. Cree un lector ficticio Pro, guarde una noticia, consulte su lista y quítela. Compruebe que el lector vea 403 al abrir una ruta administrativa.
4. Cree un anunciante ficticio, envíe una pauta con tarjeta de prueba y compruebe que aparezca pendiente.
5. Entre con la cuenta administrativa privada. Cree, edite y retire una categoría y una noticia de verificación. Seleccione una ubicación con el teclado. Apruebe la pauta y confirme la publicación en la portada con otro navegador o sesión.
6. Compruebe en las herramientas del navegador que el inicio de sesión emite una cookie con `Secure`, `HttpOnly` y `SameSite=Lax`. Cierre las sesiones de prueba.
7. Documente la URL de producción y los resultados reales.
