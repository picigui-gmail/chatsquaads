# Runbook Ejecutable: Vercel + Fly.io

## Objetivo

Disponer de un plan operativo listo para desplegar `ChatSquaads` con:

- Next.js en Vercel.
- Socket server (`server.ts`) en Fly.io.

Este runbook está preparado para ejecución manual cuando llegue el momento.

## Resultado esperado

- `https://app.tudominio.com` -> aplicación Next.js.
- `https://socket.tudominio.com` -> servidor Socket.IO.
- Comunicación en tiempo real funcionando entre clientes.

## Pre-requisitos

- Repositorio en GitHub actualizado.
- Cuenta en Vercel y Fly.io.
- Fly CLI instalado y autenticado (`fly auth login`).
- Dominio opcional (recomendado para separar `app` y `socket`).
- Variables de Supabase:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Requisito de código previo

En `server.ts`, puerto dinámico para contenedor:

```ts
const PORT = Number(process.env.PORT ?? 3001);
httpServer.listen(PORT, () => {
  console.log(`🚀 Socket Server running on port ${PORT}`);
});
```

Y CORS ligado al frontend:

```ts
origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
```

## Variables de entorno

### Vercel

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SOCKET_URL=https://socket.tudominio.com`
- `NEXT_PUBLIC_APP_URL=https://app.tudominio.com`

### Fly.io (app socket)

- `NEXT_PUBLIC_APP_URL=https://app.tudominio.com`
- `PORT=3001` (o el valor que expongas en `fly.toml`)

## Fase 1: Despliegue de Next.js en Vercel

1. Ir a Vercel > `Add New Project`.
2. Importar repositorio `chatsquaads`.
3. Confirmar framework Next.js.
4. Añadir variables de entorno de Vercel.
5. Deploy.
6. Validar URL pública temporal de Vercel.

## Fase 2: Preparar app de sockets en Fly.io

1. En local, inicializar app Fly dentro del repo:
   - `fly launch --no-deploy`
2. Ajustar `fly.toml` para el servicio socket:
   - `internal_port = 3001`
   - `auto_stop_machines = false` (recomendado para evitar cortes de conexión realtime)
   - `auto_start_machines = true`
   - al menos `min_machines_running = 1` para mantener disponibilidad
3. Configurar secretos/variables:
   - `fly secrets set NEXT_PUBLIC_APP_URL=https://app.tudominio.com`
   - `fly secrets set PORT=3001`
4. Desplegar:
   - `fly deploy`
5. Verificar URL Fly generada (`*.fly.dev`) y logs:
   - `fly logs`

## Fase 3: Conexión entre Vercel y Fly.io

1. Tomar la URL pública de Fly (o mapear `socket.tudominio.com`).
2. Configurar en Vercel:
   - `NEXT_PUBLIC_SOCKET_URL=<URL pública de Fly o dominio socket>`
3. Redeploy en Vercel.

## Fase 4: Validación funcional

1. Abrir dos sesiones de usuario (navegador normal + incógnito).
2. Acceder al mismo canal de chat.
3. Enviar mensajes y confirmar recepción instantánea.
4. Verificar logs en Fly:
   - conexión
   - unión a canal
   - difusión de mensajes
   - desconexión

## Checklist final

- [ ] Vercel en línea y estable.
- [ ] Socket server en Fly.io activo.
- [ ] `NEXT_PUBLIC_SOCKET_URL` correctamente configurada.
- [ ] CORS validado para dominio frontend.
- [ ] Mensajería realtime confirmada con 2 usuarios.
- [ ] Logs sin errores críticos.

## Troubleshooting rápido

### Socket desconectado al poco tiempo

- Revisar `auto_stop_machines` en `fly.toml`.
- Mantener al menos una máquina activa (`min_machines_running = 1`).

### Error de CORS en navegador

- Verificar `NEXT_PUBLIC_APP_URL` en secretos Fly.
- Confirmar coincidencia exacta del dominio del frontend.

### No conecta desde frontend

- Verificar `NEXT_PUBLIC_SOCKET_URL` en Vercel.
- Confirmar HTTPS y DNS del subdominio `socket`.

### La app responde pero sin realtime

- Revisar eventos `join-channel` y `new-message` en logs.
- Validar que ambos clientes usan el mismo `channelId`.

## Operación y escalado

1. Añadir health checks en Fly.
2. Añadir métricas de latencia y reconexión.
3. Si escalas horizontalmente, integrar Redis adapter para Socket.IO.
4. Definir política de reinicios y alertas.

---

_Última actualización: 16 de abril de 2026_
