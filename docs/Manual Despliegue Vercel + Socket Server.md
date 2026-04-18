# Manual de Despliegue: Vercel + Socket Server

## Objetivo

Documentar el despliegue de `ChatSquaads` cuando la app usa:

- Next.js en Vercel (frontend y rutas web).
- Socket.IO en un servidor persistente externo (tiempo real).

## Por qué se despliega en dos servicios

`Socket.IO` necesita conexiones persistentes (WebSocket) para tiempo real.  
Vercel está optimizado para frontend y funciones serverless/edge, por lo que la estrategia recomendada es separar:

- `app` en Vercel (`https://app.tudominio.com`)
- `socket` en Render/Railway/Fly/VPS (`https://socket.tudominio.com`)

## Arquitectura recomendada

1. Usuario entra a la app en `app.tudominio.com`.
2. Next.js renderiza UI y maneja rutas HTTP.
3. El cliente de chat se conecta a `socket.tudominio.com`.
4. El servidor de sockets emite/recibe eventos en tiempo real.

## Alternativas de despliegue

### Opción A: Todo en Vercel (sin servidor Socket.IO dedicado)

#### Cuándo usarla

- MVP rápido con baja concurrencia.
- Equipo pequeño que prioriza simplicidad operativa.
- Si se usa un proveedor managed para realtime (Ably, Pusher o Supabase Realtime).

#### Cómo funciona

- Next.js y APIs en Vercel.
- El tiempo real lo maneja un tercero (no `server.ts` propio).
- El cliente se conecta al proveedor realtime en lugar de `socket.tudominio.com`.

#### Pros

- Menor carga de DevOps.
- Menos mantenimiento de infraestructura.
- Despliegue y observabilidad más simples al inicio.

#### Contras

- Dependencia de proveedor externo para tiempo real.
- Menos control de bajo nivel sobre el protocolo de eventos.
- Coste variable por uso al crecer.

### Opción B: Vercel + Socket Server separado (recomendada para este proyecto)

#### Cuándo usarla

- Chat en tiempo real con control total de eventos.
- Necesidad de escalar sockets de forma independiente.
- Requisito de latencia estable y lógica realtime personalizada.

#### Cómo funciona

- App web en Vercel.
- `server.ts` en Render, Railway, Fly.io o VPS.
- Cliente conecta por `NEXT_PUBLIC_SOCKET_URL`.

#### Pros

- Máximo control técnico sobre Socket.IO.
- Escalado independiente (web vs realtime).
- Buena relación simplicidad/rendimiento para chat productivo.

#### Contras

- Dos despliegues y dos superficies de monitoreo.
- Requiere configurar CORS y variables en ambos lados.

### Opción C: Full stack en un solo proveedor con proceso persistente

#### Cuándo usarla

- Quieres una sola plataforma para frontend + backend + sockets.
- Priorizas reducir complejidad de configuración multi-proveedor.

#### Ejemplos

- Fly.io (con reverse proxy y app Node/Bun persistente).
- Railway (si hospedas también el frontend fuera de Vercel).
- VPS tradicional con Nginx/Caddy.

#### Pros

- Menos fragmentación de infraestructura.
- Control centralizado de dominios, logs y despliegue.

#### Contras

- Se pierde parte de la experiencia optimizada de Vercel para Next.js.
- Mayor responsabilidad operativa si eliges VPS.

### Opción D: Arquitectura híbrida con realtime gestionado

#### Cuándo usarla

- Quieres mantener Vercel y evitar operar sockets propios.
- Realtime importante, pero sin gestionar infraestructura websocket.

#### Stack típico

- Frontend Next.js en Vercel.
- Realtime con Ably/Pusher/Supabase Realtime.
- Persistencia principal en Supabase.

#### Pros

- Baja carga operativa.
- Escalado del realtime delegado al proveedor.

#### Contras

- Costes por eventos/conexiones.
- Acoplamiento al SDK del proveedor elegido.

## Recomendación práctica para ChatSquaads

- **Recomendación principal actual:** Opción B (`Vercel + Socket Server separado`).
- **Recomendación si quieres máxima simplicidad operativa:** Opción D (Vercel + realtime gestionado).
- **No recomendado para este caso:** intentar mantener `Socket.IO` persistente dentro de Vercel sin proveedor externo.

## Criterios de decisión rápidos

- **Menos DevOps posible:** Opción A o D.
- **Más control de tiempo real y protocolo de eventos:** Opción B.
- **Una sola plataforma para todo (sin Vercel):** Opción C.
- **Escalado de chat con menor fricción futura:** Opción B o D.

## Runbooks ejecutables ya preparados

Para ejecución operativa inmediata, ya existen estos dos runbooks en `docs/`:

1. `docs/Runbook Despliegue Ejecutable (Vercel + Railway).md`
2. `docs/Runbook Despliegue Ejecutable (Vercel + Fly.io).md`

Recomendación: usar Railway como primera opción por simplicidad y dejar Fly.io como plan B.

## Variables de entorno

### En Vercel (App Next.js)

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SOCKET_URL` (URL pública del socket server)
- `NEXT_PUBLIC_APP_URL` (URL pública de la app, ej. `https://app.tudominio.com`)

### En servidor de sockets

- `NEXT_PUBLIC_APP_URL` (origen permitido por CORS para el frontend)
- `PORT` (opcional; en varios proveedores viene inyectado automáticamente)

## Ajuste recomendado en `server.ts`

Para producción, el puerto no debe estar fijo en `3001`.  
Usar variable `PORT` con fallback local:

```ts
const PORT = Number(process.env.PORT ?? 3001);
httpServer.listen(PORT, () => {
  console.log(`🚀 Socket Server running on port ${PORT}`);
});
```

Y mantener CORS contra la URL real del frontend:

```ts
origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
```

## Pasos de despliegue (checklist)

1. **Preparar repo**
   - Confirmar que `bun dev` funciona local.
   - Confirmar que la app conecta al socket local `http://localhost:3001`.

2. **Desplegar app en Vercel**
   - Importar repositorio.
   - Configurar variables de entorno de la app.
   - Desplegar y validar acceso web.

3. **Desplegar socket server en proveedor persistente**
   - Crear servicio con comando de arranque: `bun server.ts`.
   - Configurar variable `NEXT_PUBLIC_APP_URL` con la URL de Vercel.
   - Exponer URL pública HTTPS del servicio.

4. **Conectar ambos servicios**
   - En Vercel, establecer `NEXT_PUBLIC_SOCKET_URL` con la URL pública del socket server.
   - Redeploy de la app.

5. **Validar en producción**
   - Abrir dos pestañas/usuarios.
   - Enviar mensajes y verificar recepción en tiempo real.
   - Revisar logs de socket (`connection`, `join-channel`, `new-message`, `disconnect`).

## Escenarios y solución rápida

- **No conecta al socket**
  - Revisar `NEXT_PUBLIC_SOCKET_URL`.
  - Verificar que el socket server esté vivo.
  - Confirmar HTTPS válido.

- **Error de CORS**
  - Revisar `NEXT_PUBLIC_APP_URL` en el servidor de sockets.
  - Verificar que coincida exactamente con el dominio de Vercel (sin trailing slash).

- **Puerto incorrecto en producción**
  - Confirmar que el código usa `process.env.PORT`.
  - Evitar hardcodear `3001` fuera de local.

## Operación y mantenimiento

- Mantener logs básicos de conexión/desconexión.
- Monitorear reinicios del proceso del socket server.
- Versionar cambios de infraestructura junto con cambios de código.

## Nota de seguridad

- No abrir CORS con `*` en producción.
- No exponer secretos en variables `NEXT_PUBLIC_*` (solo valores públicos del cliente).
- Habilitar rate limiting y validación de payload en eventos socket (`join-channel`, `new-message`).
- Si hay múltiples instancias de socket server, usar adapter distribuido (Redis adapter de Socket.IO).

---

_Última actualización: 16 de abril de 2026 (manual principal + referencia de runbooks)_
