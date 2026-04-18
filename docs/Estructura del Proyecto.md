# Estructura del Proyecto - ChatSquaads Elite

## 📂 Directorios Clave

### `src/app`

- `/chat/admin/users`: Centro de Gobernanza de Operadores.
- `/auth/confirm`: Punto de entrada seguro para validación de tokens.
- `/chat/profile`: Gestión de perfil de operador.

### `src/components`

- `ChatProvider.tsx`: Motor central (Sockets, Presencia, Mensajería Directa, Gestión de Estado).
- `ChatRoom.tsx`: Interfaz de despliegue principal (Multimedia, Código, Reacciones, Lista de Operadores).

### `src/lib`

- `email.ts`: Integración con Nodemailer.
- `email-templates.ts`: Plantillas HTML corporativas.
- `security.ts`: Motores de encriptación E2EE y DLP.
- `snowflake.ts`: Generador de identificadores de 64 bits.

## 🛰️ Funcionalidades Avanzadas (2026)

- **Mensajería Directa (DM):** Canales privados entre dos operadores con visibilidad restringida vía RLS.
- **Membresía Dinámica:** Tabla `channel_members` para control granular de acceso a canales privados y públicos.
- **Sincronización Realtime:** Evento `dm-created` para orquestación instantánea de nuevos chats privados.

## 🛠️ Tecnologías Core

- **Framework:** Next.js 16.2.1 (Turbopack).
- **Estilos:** Tailwind CSS 4.0.
- **Tiempo Real:** Socket.io (Railway) + Supabase Realtime (Presencia).
- **Persistencia:** PostgreSQL (Supabase).
- **Audio:** Mic-recorder-to-mp3 (192kbps).

## Control de versiones (GitHub)

- Repositorio Git inicializado en local con remoto `origin`: `https://github.com/picigui-gmail/chatsquaads.git` (rama `main`).
- Detalle de creación del repo en GitHub, primer `push` y autenticación: ver [Conexion-repositorio-GitHub.md](./Conexion-repositorio-GitHub.md).

---

_Mapa de Red v1.1.0 - Abril 2026_
