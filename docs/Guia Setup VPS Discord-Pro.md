# Guía de Configuración VPS: Arquitectura "Discord-Pro"

Esta guía detalla cómo configurar el VPS en Hetzner para soportar la nueva infraestructura de ChatSquaads con LiveKit SFU, Redis y Tailscale.

## 1. Requisitos del VPS
- **Proveedor:** Hetzner (Recomendado: CX32 o superior).
- **OS:** Ubuntu 24.04 LTS.
- **Red:** Habilitar IPv6 y red privada Tailscale.

## 2. Instalación de Tailscale
Conecta tu VPS a la red privada para asegurar la base de datos y comunicaciones internas:
```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

## 3. Instalación de Docker y Docker Compose
```bash
sudo apt update && sudo apt install -p docker.io docker-compose -y
```

## 4. Configuración de LiveKit (Docker Compose)
Crea una carpeta `infra` y un archivo `docker-compose.yml`:

```yaml
version: '3.9'
services:
  livekit:
    image: livekit/livekit-server:latest
    command: --config /etc/livekit.yaml
    restart: always
    network_mode: "host"
    volumes:
      - ./livekit.yaml:/etc/livekit.yaml
    env_file:
      - .env

  redis:
    image: redis:7-alpine
    command: redis-server --save 60 1 --loglevel warning
    restart: always
    ports:
      - "6379:6379"
```

### Archivo `livekit.yaml`
```yaml
port: 7880
bind_addresses:
    - ""
rtc:
    udp_port: 7882
    tcp_port: 7881
    use_external_ip: true
redis:
    address: localhost:6379
keys:
    API_KEY: "tu_api_key"
    API_SECRET: "tu_api_secret"
```

## 5. Configuración de Firewall (UFW)
Abre solo los puertos imprescindibles:
```bash
# SSH (Solo vía Tailscale si es posible)
sudo ufw allow in on tailscale0 to any port 22

# LiveKit Señalización
sudo ufw allow 7880/tcp
sudo ufw allow 7881/tcp

# LiveKit WebRTC (UDP)
sudo ufw allow 7882/udp
sudo ufw allow 50000:60000/udp

# HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

sudo ufw enable
```

## 6. Variables de Entorno (.env)
En el servidor de Sockets (`server.ts`) y el Frontend:
```bash
# LiveKit Config
LIVEKIT_API_KEY=tu_api_key
LIVEKIT_API_SECRET=tu_api_secret
NEXT_PUBLIC_LIVEKIT_URL=wss://tu-dominio-livekit.com

# Red Privada
REDIS_URL=redis://localhost:6379
```

## 7. Despliegue con PM2
Para el servidor de sockets:
```bash
bun install
pm2 start server.ts --name chatsquaads-sockets
```

---
_Gobernanza de Infraestructura v2.0 - Abril 2026_
