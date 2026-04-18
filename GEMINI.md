# 🚀 ChatSquaads - Core Context (2026)

## 🪐 El Alma del Proyecto

**ChatSquaads** es una plataforma de mensajería empresarial de alto rendimiento diseñada para emular la robustez de Slack o Discord. Utiliza una arquitectura limpia y tecnologías de vanguardia para garantizar una latencia sub-50ms y una integridad de datos absoluta.

## 🧠 Protocolos de Ingeniería de Contexto (MANDATORIO)

### 1. Identidad y Propósito

Este proyecto se rige por los estándares de **Elite Senior Software Engineer (2026)**. Toda intervención debe priorizar la eficiencia de tokens y la precisión arquitectónica.

### 2. Clasificación de Tareas

- **Libertad Baja:** Cambios en el sistema de IDs (Snowflake), persistencia en Supabase o lógica de Sockets.
- **Libertad Media:** Implementación de nuevos casos de uso o adaptadores de infraestructura.
- **Libertad Alta:** Creación de componentes UI y mejoras visuales con Tailwind CSS 4.

### 3. Ética de Trabajo

- **Norma esencial de inicio:** Utiliza las Skills y los MCPs que necesites de los que tienes instalados y habla al usuario siempre en español.
- **Uso Obligatorio de Bun:** No utilices npm, yarn o pnpm.
- **Tipado Estricto:** Prohibido el uso de `any`.
- **Validación Continua:** Ejecuta `bun x tsc --noEmit` antes de finalizar cualquier tarea.

## 🛠️ Documentación Técnica Detallada

Para realizar tareas bien informadas, consulta los siguientes documentos especializados en la carpeta `docs/`:

1.  [**Stack Tecnológico**](./docs/stack-tecnologico.md): Versiones exactas y herramientas utilizadas.
2.  [**Arquitectura del Sistema**](./docs/arquitectura.md): Patrones de diseño (Clean Architecture, DDD, Snowflake IDs).
3.  [**Esquema de Datos**](./docs/esquema-datos.md): Tablas de Supabase, relaciones y script SQL.
4.  [**Guía para Agentes de IA**](./docs/guia-ia.md): Manual de instrucciones específicas para la colaboración de IAs.
5.  [**Plan de Desarrollo**](./docs/plan-desarrollo.md): Hoja de ruta para un producto profesional.
6.  [**Estrategia de Testing**](./docs/testing.md): Detalles sobre la suite de pruebas automatizadas.
7.  [**Manual Despliegue Vercel + Socket Server**](./docs/Manual%20Despliegue%20Vercel%20%2B%20Socket%20Server.md): Guía operativa para desplegar la app y el servidor de tiempo real en servicios separados.
8.  [**Runbook Despliegue Ejecutable (Vercel + Railway)**](<./docs/Runbook%20Despliegue%20Ejecutable%20(Vercel%20%2B%20Railway).md>): Procedimiento paso a paso listo para aplicar en producción cuando llegue el momento.
9.  [**Runbook Despliegue Ejecutable (Vercel + Fly.io)**](<./docs/Runbook%20Despliegue%20Ejecutable%20(Vercel%20%2B%20Fly.io).md>): Plan alternativo listo para desplegar sockets en Fly.io manteniendo Next.js en Vercel.

## 🏁 Cómo Iniciar el Proyecto

0.  **Variables de Entorno:** Configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en el archivo `.env`.
1.  **Poblar Base de Datos:** Ejecuta el script SQL en `docs/esquema-datos.md` en Supabase y luego corre `bun seed:supabase`.
2.  **Modo Desarrollo:** `bun dev` (Next.js en 3000, Sockets en 3001).

---

_Actualizado: 16 de Abril de 2026 - 10:50_
