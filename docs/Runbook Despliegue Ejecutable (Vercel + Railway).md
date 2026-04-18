# Runbook Ejecutable: Vercel + Railway

## Objetivo

Tener una guía operativa lista para ejecutar cuando toque desplegar `ChatSquaads` en producción con:

- App Next.js en Vercel.
- Socket server (`server.ts`) en Railway.

Este documento **no ejecuta nada automáticamente**. Es una secuencia manual, validada y lista para usar.

## Resultado esperado

- `https://app.tudominio.com` -> Next.js en Vercel.
- `https://socket.tudominio.com` -> Socket.IO en Railway.
- Mensajería en tiempo real funcional entre múltiples clientes.

## Pre-requisitos

- Repositorio actualizado en GitHub.
- Cuenta en Vercel y Railway.
- Dominio (opcional, recomendado).
- Variables de Supabase disponibles:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Cambios mínimos de código requeridos antes del despliegue

En `server.ts`, puerto dinámico para producción:

```ts
const PORT = Number(process.env.PORT ?? 3001);
httpServer.listen(PORT, () => {
  console.log(`🚀 Socket Server running on port ${PORT}`);
});
```

CORS alineado al frontend:

```ts
origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
```

## Variables de entorno finales

### Vercel (proyecto Next.js)

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SOCKET_URL=https://socket.tudominio.com`
- `NEXT_PUBLIC_APP_URL=https://app.tudominio.com`

### Railway (servicio socket)

- `NEXT_PUBLIC_APP_URL=https://app.tudominio.com`
- `PORT` (Railway suele inyectarlo; dejar configurable igualmente)

## Fase 1: Desplegar App en Vercel

1. Entrar a Vercel > `Add New Project`.
2. Importar el repositorio `chatsquaads`.
3. Framework detectado: Next.js.
4. Build command: dejar por defecto (o la detectada por Vercel).
5. Añadir variables de entorno de Vercel (excepto `NEXT_PUBLIC_SOCKET_URL` si aún no tienes dominio socket final).
6. Deploy.
7. Validar que abre correctamente la URL temporal de Vercel.

## Fase 2: Desplegar Socket Server en Railway

1. Entrar a Railway > `New Project` > `Deploy from GitHub Repo`.
2. Seleccionar el mismo repositorio.
3. Configurar Start Command:
   - `bun server.ts`
4. Configurar variables de entorno:
   - `NEXT_PUBLIC_APP_URL` con la URL de Vercel de la Fase 1.
5. Esperar despliegue y obtener URL pública de Railway.
6. Validar logs del servicio:
   - Debe aparecer `Socket Server running on port ...`.

## Fase 3: Conectar ambos servicios

1. Volver a Vercel y establecer:
   - `NEXT_PUBLIC_SOCKET_URL=<URL pública de Railway o dominio socket>`
2. Si usas dominio personalizado:
   - `app.tudominio.com` -> Vercel
   - `socket.tudominio.com` -> Railway (CNAME según proveedor)
3. Redeploy de Vercel.

## Fase 4: Verificación funcional (obligatoria)

1. Abrir la app en dos navegadores distintos o sesión normal + incógnito.
2. Iniciar sesión con dos usuarios.
3. Entrar al mismo canal/chat.
4. Enviar mensaje desde usuario A y confirmar recepción inmediata en usuario B.
5. Revisar logs de Railway:
   - `Client connected`
   - `join-channel`
   - `new-message`
   - `disconnect`

## Checklist final de salida

- [ ] Frontend responde en `app.tudominio.com`.
- [ ] Socket server responde en `socket.tudominio.com`.
- [ ] `NEXT_PUBLIC_SOCKET_URL` apunta al socket correcto.
- [ ] CORS no bloquea conexiones.
- [ ] Mensajes en tiempo real funcionales entre dos usuarios.
- [ ] Logs sin errores críticos en Vercel y Railway.

## Troubleshooting rápido

### No conecta el socket

- Confirmar `NEXT_PUBLIC_SOCKET_URL` en Vercel.
- Confirmar que Railway está en estado `Running`.
- Confirmar que la URL es HTTPS válida.

### Error de CORS

- Validar `NEXT_PUBLIC_APP_URL` en Railway.
- Debe coincidir exactamente con el dominio frontend (sin slash final).

### Funciona local pero no en producción

- Revisar uso de `process.env.PORT` en `server.ts`.
- Revisar que no haya valores locales hardcodeados.

### Mensajes no se propagan entre usuarios

- Confirmar que ambos están en el mismo `channelId`.
- Revisar eventos `join-channel` y `new-message` en logs.

## Operación continua

- Monitorear reinicios del proceso de Railway.
- Revisar picos de conexiones concurrentes.
- Programar evolución a adapter distribuido si se escala a múltiples réplicas.

## Plan de escalado (cuando aumente tráfico)

1. Añadir Redis + `@socket.io/redis-adapter` para múltiples instancias.
2. Añadir rate limit por IP/usuario para eventos críticos.
3. Añadir tracing y métricas de latencia en eventos de chat.

---

_Última actualización: 16 de abril de 2026_
