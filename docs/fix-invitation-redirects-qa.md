# Solución: Redirección de Invitaciones a dev/Producción desde Localhost

## Contexto del Problema

Al generar invitaciones de usuario o reenviarlas desde el entorno de desarrollo local (`localhost:3000`), los enlaces recibidos en el correo electrónico redirigían a la versión de producccion (`https://chatsquaads.vercel.app/`) en lugar de mantenerse en el entorno local.

Esto causaba:

1.  El usuario terminaba en el entorno equivocado (QA/Producción) al hacer clic en el enlace.
2.  Errores de `otp_expired` o tokens inválidos al intentar usar un token generado localmente en el servidor de producción/QA.

## Causa Raíz

Supabase Auth (en la nube) genera "Action Links" que apuntan a sus servidores (`https://<project-ref>.supabase.co/...`). Cuando el usuario hace clic:

1.  La petición va a Supabase.
2.  Supabase verifica el token.
3.  Supabase intenta redirigir al `redirectTo` especificado.

Sin embargo, debido a configuraciones de seguridad (Allow List de Redirect URLs) o comportamientos por defecto de Supabase Cloud, la redirección a `localhost` a veces es ignorada en favor de la "Site URL" configurada globalmente (que es la URL de QA/Prod), o el token se consume en el entorno equivocado antes de llegar a la aplicación local.

## Solución Implementada

Se modificó la lógica de generación de enlaces en los endpoints de administración para **interceptar** el enlace generado por Supabase y **reescribirlo** para que apunte directamente al servidor local.

### Archivos Modificados

1.  `app/api/admin/users/route.ts` (Crear usuario/invitación)
2.  `app/api/admin/invitations/route.ts` (Reenviar invitación)

### Lógica Aplicada

En lugar de enviar el enlace crudo de Supabase (`action_link`), hacemos lo siguiente:

1.  Generamos el link con `admin.auth.admin.generateLink(...)`.
2.  Parseamos el `action_link` resultante para extraer el `token_hash` y el `type`.
3.  Construimos manualmente una URL local usando el origen de la petición (`request.url` -> origin):
    ```typescript
    // Ejemplo de construcción de URL local
    const requestOrigin = new URL(request.url).origin; // http://localhost:3000
    const confirmationLink = `${requestOrigin}/auth/confirm?token_hash=${tokenHash}&type=${type}&next=/auth/reset`;
    ```
4.  Enviamos este enlace local en el correo electrónico a través de Nodemailer.

Esto fuerza a que el flujo de verificación comience en el servidor Next.js local (`/auth/confirm`), el cual luego se comunica con Supabase para verificar el token (Server-to-Server), evitando cualquier redirección errónea iniciada por la nube de Supabase.

## Resultados

- Las invitaciones generadas en local ahora dirigen a `http://localhost:3000/auth/reset`.
- El flujo de establecimiento de contraseña ocurre en el entorno correcto.
- Se elimina la dependencia de la configuración de redirecciones de Supabase Cloud para el desarrollo local.
