# Configuración de Clientes y Entorno

## Variables de Entorno Requeridas (.env)

### Base de Datos y Auth (Supabase)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key # Requerida para gestión de usuarios
```

### Tiempo Real (Railway / Sockets)
```bash
# En Vercel
NEXT_PUBLIC_SOCKET_URL=https://tu-socket-server.up.railway.app

# En Railway
PORT=3001
```

### Motor de Email (SMTP)
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu-contraseña-aplicacion
SMTP_FROM="Squaads Chat <noreply@squaads.com>"
```

## Configuración de Storage
Es imperativo crear un bucket en Supabase con las siguientes características:
- **Nombre:** `chat-attachments`
- **Límite de tamaño:** 50MB (52428800 bytes)
- **allowed_mime_types:** NULL (Soporte Universal)

---
_Gobernanza de Infraestructura v1.1.0_
