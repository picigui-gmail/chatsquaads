# Configuración de Credenciales SMTP

Para que el sistema pueda enviar correos electrónicos (invitaciones, recuperación de contraseña, etc.), es necesario configurar las credenciales SMTP en el archivo `.env.local`.

## Variables de Entorno

Asegúrate de tener las siguientes variables en tu archivo `.env.local`:

```bash
SMTP_HOST=smtp.ejemplo.com
SMTP_PORT=587 o 465
SMTP_USER=tu_usuario@ejemplo.com
SMTP_PASS=tu_contraseña_segura
SMTP_FROM="Squaads - Chats <noreply@squaads.com>"
```

### Detalles de Configuración

- **SMTP_HOST**: El servidor de correo saliente (ej. `smtp.gmail.com`, `smtp.sendgrid.net`).
- **SMTP_PORT**: Puerto de conexión.
  - `587`: Estándar para STARTTLS (recomendado).
  - `465`: Para SSL implícito.
- **SMTP_USER**: Tu dirección de correo o usuario de autenticación.
- **SMTP_PASS**: La contraseña de tu cuenta.
  - **Nota importante**: Si usas Gmail con autenticación de dos factores (2FA), debes generar una **Contraseña de Aplicación** (App Password) y usarla aquí. No uses tu contraseña habitual.
- **SMTP_FROM**: (Opcional) El remitente que aparecerá en los correos. Si no se define, se usará un valor por defecto.

## Encontrar las Credenciales SMTP

Credenciales SMTP de Gmail
Para obtener cada uno de esos valores:
SMTP_HOST y SMTP_PORT — Son fijos para Gmail, no necesitas buscarlos:

Host: smtp.gmail.com
Puerto: 587 (TLS) o 465 (SSL)

SMTP_USER — Es simplemente tu dirección de Gmail, ej: tuemail@gmail.com
SMTP_PASSWORD — Aquí está el punto importante. Gmail ya no permite usar tu contraseña normal. Debes usar una Contraseña de Aplicación:

Cuando insertes la contraseña en tu archivo .env.local, asegúrate de eliminar los espacios.

⚠️ Importante: Nunca subas ese archivo .env a un repositorio público (GitHub, etc.). Asegúrate de tenerlo en tu .gitignore.

## Modo Desarrollo

Si estas variables no están configuradas, el sistema detectará que faltan credenciales y **no intentará enviar el correo real**. En su lugar, mostrará el contenido del email en la consola del servidor para fines de depuración.
