import { Server } from 'socket.io';
import { createServer } from 'http';
import { AccessToken } from 'livekit-server-sdk';

/**
 * Socket.io Server for ChatSquaads (2026)
 * PRODUCTION-READY: LiveKit SFU Integration + Railway Fixed Handshake
 */

const PORT = process.env.PORT || 3001;
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || 'devkey';
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || 'secret';

// 1. Servidor HTTP que NO interfiere con Socket.io
const httpServer = createServer((req, res) => {
  // Solo respondemos si la ruta es exactamente '/' o '/health'
  if (req.url === '/' || req.url === '/health') {
    res.writeHead(200, { 
      'Content-Type': 'text/plain',
      'Access-Control-Allow-Origin': 'https://chatsquaads.vercel.app',
      'Access-Control-Allow-Credentials': 'true'
    });
    res.end('Socket Server Operational with LiveKit');
    return;
  }
});

// 2. Configuración de Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: ["https://chatsquaads.vercel.app", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true
  },
  allowEIO3: true,
  transports: ['polling', 'websocket'],
  pingTimeout: 60000,
  pingInterval: 25000
});

io.on('connection', (socket) => {
  console.log('📡 [SOCKET] Connected:', socket.id);

  socket.on('join-channel', (id) => socket.join(id));
  socket.on('leave-channel', (id) => socket.leave(id));
  
  socket.on('new-message', (msg) => socket.to(msg.channelId).emit('message-received', msg));
  socket.on('update-message', (data) => socket.to(data.channelId).emit('message-updated', data));
  socket.on('delete-message', (data) => socket.to(data.channelId).emit('message-deleted', data));
  socket.on('message-reaction', (data) => socket.to(data.channelId).emit('reaction-received', data));

  socket.on('new-dm', (data) => io.emit('dm-created', data));
  socket.on('delete-channel', (data) => io.emit('channel-deleted', data));

  // --- LIVEKIT TOKEN GENERATION ---
  socket.on('request-livekit-token', async (data: { room: string, identity: string, username: string }) => {
    try {
      const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
        identity: data.identity,
        name: data.username,
      });
      at.addGrant({ roomJoin: true, room: data.room, canPublish: true, canSubscribe: true });
      const token = await at.toJwt();
      socket.emit('livekit-token-generated', { token });
    } catch (error) {
      console.error('❌ Error generating LiveKit token:', error);
      socket.emit('livekit-error', { message: 'Failed to generate token' });
    }
  });

  // --- LLAMADAS (Legacy P2P Signalers - Kept for compatibility during migration) ---
  socket.on('initiate-call', (data) => socket.broadcast.emit('incoming-call', data));
  socket.on('accept-call', (data) => io.emit('call-accepted', data));
  socket.on('reject-call', (data) => io.emit('call-rejected', data));
  socket.on('end-call', (data) => io.emit('call-ended', data));
  socket.on('call-status-changed', (data) => io.emit('partner-status-updated', data));
  socket.on('webrtc-signal', (data) => io.emit('webrtc-signal-received', data));

  socket.on('disconnect', (reason) => {
    console.log(`🔌 [SOCKET] Disconnected (${socket.id}):`, reason);
  });
});

// Protección de proceso
process.on('uncaughtException', (err) => console.error('🔥 CRITICAL ERROR:', err));

httpServer.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`🚀 SERVER RUNNING ON 0.0.0.0:${PORT}`);
});
