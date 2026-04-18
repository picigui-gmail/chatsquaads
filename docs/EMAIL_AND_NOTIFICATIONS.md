# 📬 Sistema de Emails y Comunicaciones Críticas

Squaads Chat utiliza un motor híbrido para asegurar que la información de acceso y las invitaciones lleguen siempre a su destino en el entorno correcto.

## 1. Infraestructura de Envío
- **Motor:** Nodemailer (SMTP).
- **Configuración:** Variables `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`.
- **Modo Desarrollo:** Si faltan credenciales, los emails se imprimen en la terminal local para auditoría sin ser enviados.

## 2. Protocolo de Recuperación de Acceso
Para evitar conflictos de redirección entre entornos (Localhost vs Vercel), el sistema utiliza el siguiente flujo:
1. El Admin dispara la **Server Action** `resetUserPasswordAction`.
2. Se genera un token en Supabase Admin Auth.
3. Se intercepta el enlace original y se reescribe para apuntar a la ruta interna `/auth/confirm`.
4. El usuario recibe un email corporativo nítido y, al pulsar, es validado por nuestra app antes de permitirle cambiar la contraseña.

## 3. Notificaciones de Interfaz (Elite UI)
Hemos eliminado los diálogos genéricos del sistema operativo.
- **Alertas Personalizadas:** Modales nítidos sobre fondo difuminado.
- **Tipos de Aviso:**
    - `error`: Notificaciones críticas en rojo.
    - `success`: Confirmaciones operativas en verde esmeralda.
    - `confirm`: Diálogos de doble factor para acciones de gobernanza.
- **Sonido:** Doble pulso armónico de 0.5s para mensajes entrantes (HIFI Audio).

---
_Protocolo de Comunicación Actualizado: 17 de Abril de 2026_
