# Esquema de Base de Datos - ChatSquaads (Abril 2026)

## 🏗️ Tablas Principales

### Perfiles (`profiles`)
| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` | Referencia a `auth.users` |
| `username` | `text` | Identidad en red (única) |
| `email` | `text` | Dirección de contacto oficial |
| `phone` | `text` | Línea directa del operador |
| `schedule` | `text` | Ventana operativa disponible |
| `bio` | `text` | Notas de campo y perfil |
| `status` | `text` | Estado estático (online/offline) |
| `role` | `user_role` | `admin`, `moderator`, `member` |
| `is_active` | `boolean` | Estado de la cuenta (Gobernanza) |
| `updated_at` | `timestamptz` | Última sincronía |

### Canales (`channels`)
| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `text` | Snowflake ID |
| `slug` | `text` | Identificador URL (único) |
| `name` | `text` | Nombre visible del canal |
| `description`| `text` | Propósito del canal |
| `is_private` | `boolean` | Flag de privacidad |
| `type` | `channel_type`| `public` o `direct` |
| `inserted_at`| `timestamptz` | Fecha de creación |

### Miembros de Canal (`channel_members`)
| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` | ID único |
| `channel_id` | `text` | Referencia a `channels` |
| `user_id` | `uuid` | Referencia a `profiles` |
| `inserted_at`| `timestamptz` | Fecha de unión |

### Mensajes (`messages`)
**Estado Realtime: HABILITADO (Socket.io + Supabase)**

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `text` | Snowflake ID |
| `content` | `text` | Contenido (Cifrado E2EE) |
| `user_id` | `uuid` | Referencia a `profiles` |
| `channel_id` | `text` | Canal de transmisión |
| `file_url` | `text` | Enlace a Supabase Storage |
| `file_type` | `text` | `image`, `video`, `audio`, `file` |
| `file_name` | `text` | Nombre original del adjunto |
| `inserted_at` | `timestamptz` | Sello temporal de emisión |

### Reacciones (`reactions`)
| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` | ID único |
| `message_id` | `text` | Referencia al mensaje |
| `user_id` | `uuid` | Operador que reacciona |
| `emoji` | `text` | Identificador visual de reacción |

## 🛡️ Almacenamiento (Storage)
- **Bucket:** `chat-attachments`
- **Límite:** 50MB por archivo.
- **Acceso:** Público para lectura, restringido a operadores para subida.

---
_Documentación de Gobernanza v1.2.0_
