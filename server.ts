import { Server } from 'socket.io';
import { createServer } from 'http';

/**
 * Socket.io Server for ChatSquaads (2026)
 * PRODUCTION-READY: Railway Fixed Handshake
 */

const PORT = process.env.PORT || 3001;

// 1. Servidor HTTP que NO interfiere con Socket.io
const httpServer = createServer((req, res) => {
  // Solo respondemos si la ruta es exactamente '/' o '/health'
  if (req.url === '/' || req.url === '/health') {
    res.writeHead(200, { 
      'Content-Type': 'text/plain',
      'Access-Control-Allow-Origin': 'https://chatsquaads.vercel.app',
      'Access-Control-Allow-Credentials': 'true'
    });
    res.end('Socket Server Operational');
    return;
  }
  // Para cualquier otra ruta (como /socket.io/...), no hacemos nada 
  // y dejamos que el motor de Socket.io tome el control.
});

// 2. Configuración de Socket.io con Origen Fijo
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

  // --- LLAMADAS ---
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
