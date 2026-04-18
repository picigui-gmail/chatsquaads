'use client';

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { createClient } from '@/infrastructure/lib/supabase-client';
import { Message, Channel, User } from '@/types';
import { SupabaseChatRepository } from '@/infrastructure/adapters/SupabaseChatRepository';
import { Snowflake } from '@/lib/snowflake';
import { io, Socket } from 'socket.io-client';
import { EncryptionService } from '@/lib/security';
import { X, AlertTriangle, Info, CheckCircle2, Phone, PhoneOff, Video, Activity, Mic, MicOff } from 'lucide-react';

interface ModalConfig {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm?: () => void;
  type: 'danger' | 'info' | 'error' | 'success';
  isConfirm: boolean;
}

interface ChatContextType {
  messages: Message[];
  channels: Channel[];
  activeChannel: Channel | null;
  setActiveChannel: (channel: Channel) => void;
  sendMessage: (content: string, parentId?: string | null, fileProps?: { url: string, type: 'image' | 'file' | 'audio' | 'video', name: string }) => Promise<void>;
  updateMessage: (id: string, content: string) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  toggleReaction: (messageId: string, emoji: string) => Promise<void>;
  uploadFile: (file: File, type: 'image' | 'file' | 'audio' | 'video') => Promise<string | null>;
  createChannel: (name: string, slug: string) => Promise<void>;
  deleteChannel: (id: string) => Promise<void>;
  openDM: (targetUserId: string) => Promise<void>;
  initiateCall: (targetUserId: string) => void;
  acceptCall: () => void;
  rejectCall: () => void;
  endCall: () => void;
  toggleMic: () => void;
  callState: 'idle' | 'calling' | 'incoming' | 'active';
  callPartner: User | null;
  isMuted: boolean;
  isPartnerMuted: boolean;
  localVolumes: number[];
  remoteVolumes: number[];
  confirmAction: (config: { title: string, message: string, onConfirm: () => void, type?: 'danger' | 'info' }) => void;
  showAlert: (config: { title: string, message: string, type?: 'error' | 'info' }) => void;
  signOut: () => Promise<void>;
  isLoading: boolean;
  currentUser: User | null;
  users: User[];
  onlineUsers: Set<string>;
  unreadCounts: Record<string, number>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || (typeof window !== 'undefined' ? 'http://localhost:3001' : '');

// Asegurar protocolo para producción
const FINAL_SOCKET_URL = SOCKET_URL.startsWith('http') ? SOCKET_URL : `https://${SOCKET_URL}`;

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  // Estados de Llamada
  const [callState, setCallState] = useState<'idle' | 'calling' | 'incoming' | 'active'>('idle');
  const [callPartner, setCallPartner] = useState<User | null>(null);
  const [callChannelId, setCallChannelId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPartnerMuted, setIsPartnerMuted] = useState(false);
  
  const [localVolumes, setLocalVolumes] = useState<number[]>([0,0,0,0,0,0,0,0]);
  const [remoteVolumes, setRemoteVolumes] = useState<number[]>([0,0,0,0,0,0,0,0]);
  
  const callPartnerRef = useRef<User | null>(null);
  const callChannelIdRef = useRef<string | null>(null);
  const ringtoneIntervalRef = useRef<any>(null);
  const audioAnalyserRef = useRef<AnalyserNode | null>(null);
  const remoteAnalyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const pendingOfferRef = useRef<any>(null);
  const pendingIceCandidatesRef = useRef<any[]>([]);
  
  const [modal, setModal] = useState<ModalConfig>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    isConfirm: false
  });

  // WebRTC Refs
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);

  const channelsRef = useRef<Channel[]>([]);
  const usersRef = useRef<User[]>([]);
  const activeChannelRef = useRef<Channel | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const currentUserRef = useRef<User | null>(null);
  const presenceChannelRef = useRef<any>(null);

  const supabase = createClient();
  const repository = new SupabaseChatRepository();

  useEffect(() => {
    channelsRef.current = channels;
    usersRef.current = users;
    currentUserRef.current = currentUser;
  }, [channels, users, currentUser]);

  useEffect(() => {
    callPartnerRef.current = callPartner;
    callChannelIdRef.current = callChannelId;
  }, [callPartner, callChannelId]);

  useEffect(() => {
    activeChannelRef.current = activeChannel;
    if (activeChannel) {
      setUnreadCounts(prev => ({ ...prev, [activeChannel.id]: 0 }));
    }
  }, [activeChannel]);

  const playNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playTone = (freq: number, start: number, duration: number, volume: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq / 2, start + duration);
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.01, start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };
      playTone(880, audioCtx.currentTime, 0.4, 0.25);
      playTone(660, audioCtx.currentTime + 0.15, 0.4, 0.15);
    } catch (e) {}
  };

  const playRingtone = () => {
    if (ringtoneIntervalRef.current) return;
    try {
      // @ts-ignore
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const play = () => {
        const start = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, start);
        osc.frequency.exponentialRampToValueAtTime(880, start + 0.5);
        gain.gain.setValueAtTime(0.1, start);
        gain.gain.exponentialRampToValueAtTime(0.01, start + 0.5);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(start + 0.5);
      };
      play();
      ringtoneIntervalRef.current = setInterval(play, 1500);
    } catch (e) {}
  };

  const stopRingtone = () => {
    if (ringtoneIntervalRef.current) {
      clearInterval(ringtoneIntervalRef.current);
      ringtoneIntervalRef.current = null;
    }
  };

  // --- LÓGICA WEBRTC ---
  const setupWebRTC = async (isCaller: boolean, targetUserId: string) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioCtx.state === 'suspended') await audioCtx.resume();

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 32;
      source.connect(analyser);
      audioAnalyserRef.current = analyser;

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }]
      });
      peerConnectionRef.current = pc;

      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      pc.ontrack = (event) => {
        const remoteStream = event.streams[0];
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = remoteStream;
          remoteAudioRef.current.play().catch(() => {});
        }

        try {
          const rSource = audioCtx.createMediaStreamSource(remoteStream);
          const rAnalyser = audioCtx.createAnalyser();
          rAnalyser.fftSize = 32;
          rSource.connect(rAnalyser);
          remoteAnalyserRef.current = rAnalyser;
        } catch (e) {}
      };

      const updateVolumes = () => {
        if (audioAnalyserRef.current) {
          const data = new Uint8Array(audioAnalyserRef.current.frequencyBinCount);
          audioAnalyserRef.current.getByteFrequencyData(data);
          setLocalVolumes(Array.from(data).slice(0, 8).map(v => v / 2.55));
        }
        if (remoteAnalyserRef.current) {
          const rData = new Uint8Array(remoteAnalyserRef.current.frequencyBinCount);
          remoteAnalyserRef.current.getByteFrequencyData(rData);
          setRemoteVolumes(Array.from(rData).slice(0, 8).map(v => v / 2.55));
        }
        animationFrameRef.current = requestAnimationFrame(updateVolumes);
      };
      updateVolumes();

      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          socketRef.current.emit('webrtc-signal', { targetUserId, signal: event.candidate, callerId: currentUser?.id });
        }
      };

      if (isCaller) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socketRef.current?.emit('webrtc-signal', { targetUserId, signal: offer, callerId: currentUser?.id });
      } else if (pendingOfferRef.current) {
        await pc.setRemoteDescription(new RTCSessionDescription(pendingOfferRef.current));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socketRef.current?.emit('webrtc-signal', { targetUserId, signal: answer, callerId: currentUser?.id });
        for (const cand of pendingIceCandidatesRef.current) { await pc.addIceCandidate(new RTCIceCandidate(cand)); }
        pendingOfferRef.current = null;
        pendingIceCandidatesRef.current = [];
      }

      return pc;
    } catch (error) {
      showAlert({ title: 'Error de Audio', message: 'Revisa tu micrófono.', type: 'error' });
      return null;
    }
  };

  const cleanupWebRTC = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    localStreamRef.current?.getTracks().forEach(track => track.stop());
    localStreamRef.current = null;
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    audioAnalyserRef.current = null;
    remoteAnalyserRef.current = null;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
    setLocalVolumes(new Array(8).fill(0));
    setRemoteVolumes(new Array(8).fill(0));
  };

  // 1. Inicialización ÚNICA del Socket
  useEffect(() => {
    if (typeof window === 'undefined' || !FINAL_SOCKET_URL || socketRef.current) return;

    console.log('🔌 Connecting to Socket server:', FINAL_SOCKET_URL);
    const socket = io(FINAL_SOCKET_URL, { 
      reconnection: true, 
      reconnectionAttempts: 10,
      withCredentials: true,
      transports: ['polling', 'websocket']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
      channelsRef.current.forEach(ch => socket.emit('join-channel', ch.id));
    });

    socket.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
    });

    socket.on('message-received', (newMessage: Message) => {
      if (newMessage.userId !== currentUserRef.current?.id) playNotificationSound();
      if (activeChannelRef.current?.id === newMessage.channelId) {
        setMessages(prev => (prev.some(m => m.id === newMessage.id) ? prev : [...prev, { ...newMessage, insertedAt: new Date(newMessage.insertedAt) }]));
      } else {
        setUnreadCounts(prev => ({ ...prev, [newMessage.channelId]: (prev[newMessage.channelId] || 0) + 1 }));
      }
    });

    socket.on('channel-deleted', (data: { id: string }) => {
      setChannels(prev => prev.filter(c => c.id !== data.id));
      setMessages(prev => prev.filter(m => m.channelId !== data.id));
      socket.emit('leave-channel', data.id);
      if (activeChannelRef.current?.id === data.id) {
        const publicChannels = channelsRef.current.filter(c => (c.type === 'public' || !c.type) && c.id !== data.id);
        setActiveChannel(publicChannels.length > 0 ? publicChannels[0] : null);
      }
    });

    socket.on('incoming-call', (data: { targetUserId: string, caller: any, channelId: string }) => {
      if (data.targetUserId === currentUserRef.current?.id) {
        setCallPartner(data.caller);
        setCallChannelId(data.channelId);
        setCallState('incoming');
        playRingtone();
      }
    });

    socket.on('call-accepted', async (data: { callerId: string, receiverId: string, channelId: string }) => {
      if (data.callerId === currentUserRef.current?.id) {
        setCallState('active');
        stopRingtone();
      }
      if (data.callerId === currentUserRef.current?.id || data.receiverId === currentUserRef.current?.id) {
        const targetChannel = channelsRef.current.find(c => c.id === data.channelId);
        if (targetChannel) setActiveChannel(targetChannel);
      }
    });

    socket.on('call-rejected', (data: { callerId: string, channelId: string }) => {
      if (data.callerId === currentUserRef.current?.id) {
        setCallState('idle');
        setCallPartner(null);
        stopRingtone();
        showAlert({ title: 'Llamada rechazada', message: 'El usuario no puede atender.', type: 'info' });
      }
    });

    socket.on('call-ended', (data: { channelId: string }) => {
      cleanupWebRTC();
      setCallState('idle');
      setCallPartner(null);
      setIsMuted(false);
      setIsPartnerMuted(false);
      stopRingtone();
    });

    socket.on('partner-status-updated', (data: { userId: string, isMuted: boolean }) => {
      if (data.userId === callPartnerRef.current?.id) setIsPartnerMuted(data.isMuted);
    });

    socket.on('webrtc-signal-received', async (data: { targetUserId: string, signal: any, callerId: string }) => {
      if (data.targetUserId === currentUserRef.current?.id) {
        if (data.signal.type === 'offer') {
          if (peerConnectionRef.current) {
            await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.signal));
            const answer = await peerConnectionRef.current.createAnswer();
            await peerConnectionRef.current.setLocalDescription(answer);
            socketRef.current?.emit('webrtc-signal', { targetUserId: data.callerId, signal: answer, callerId: currentUserRef.current?.id });
          } else {
            pendingOfferRef.current = data.signal;
          }
        } else if (data.signal.type === 'answer') {
          if (peerConnectionRef.current) await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.signal));
        } else if (data.signal.candidate) {
          if (peerConnectionRef.current) { try { await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(data.signal)); } catch (e) {} }
          else { pendingIceCandidatesRef.current.push(data.signal); }
        }
      }
    });

    socket.on('dm-created', (data: { channel: Channel, targetUserId: string }) => {
      if (data.targetUserId === currentUserRef.current?.id || data.channel.slug.includes(currentUserRef.current?.id || '')) {
        setChannels(prev => (prev.some(c => c.id === data.channel.id) ? prev : [...prev, { ...data.channel, insertedAt: new Date(data.channel.insertedAt) }]));
        socket.emit('join-channel', data.channel.id);
      }
    });

    socket.on('message-updated', (data: { id: string, content: string }) => setMessages(prev => prev.map(m => m.id === data.id ? { ...m, content: data.content } : m)));
    socket.on('message-deleted', (data: { id: string }) => setMessages(prev => prev.filter(m => m.id !== data.id)));
    socket.on('reaction-received', (data: { messageId: string, userId: string, emoji: string }) => {
      setMessages(prev => prev.map(m => {
        if (m.id !== data.messageId) return m;
        const reactions = m.reactions || [];
        const existingIndex = reactions.findIndex(r => r.userId === data.userId && r.emoji === data.emoji);
        if (existingIndex > -1) {
          const nr = [...reactions];
          nr.splice(existingIndex, 1);
          return { ...m, reactions: nr };
        }
        return { ...m, reactions: [...reactions, { id: 'remote-' + Date.now(), messageId: data.messageId, userId: data.userId, emoji: data.emoji }] };
      }));
    });
    return () => { if (socketRef.current) { socketRef.current.disconnect(); socketRef.current = null; } };
  }, []);

  useEffect(() => {
    if (socketRef.current?.connected) channels.forEach(ch => socketRef.current?.emit('join-channel', ch.id));
  }, [channels.length]);

  useEffect(() => {
    if (!currentUser) return;
    const presenceChannel = supabase.channel('online-users', { config: { presence: { key: currentUser.id } } });
    presenceChannelRef.current = presenceChannel;
    presenceChannel.on('presence', { event: 'sync' }, () => {
      const state = presenceChannel.presenceState();
      const onlineIds = new Set<string>();
      Object.keys(state).forEach(id => onlineIds.add(id));
      setOnlineUsers(onlineIds);
    }).subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await presenceChannel.track({ id: currentUser.id, username: currentUser.username, online_at: new Date().toISOString() });
    });
    return () => { if (presenceChannel) { supabase.removeChannel(presenceChannel); presenceChannelRef.current = null; } };
  }, [currentUser]);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          const { data: profile } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
          if (profile) setCurrentUser({ id: profile.id, username: profile.username, avatarUrl: profile.avatar_url, status: profile.status, role: profile.role || 'member', isActive: profile.is_active ?? true, updatedAt: new Date(profile.updated_at), email: profile.email, phone: profile.phone, schedule: profile.schedule, bio: profile.bio });
        }
        const chs = await repository.getChannels();
        setChannels(chs);
        const { data: profiles } = await supabase.from('profiles').select('*');
        if (profiles) setUsers(profiles.map(p => ({ id: p.id, username: p.username, avatarUrl: p.avatar_url, status: p.status, role: p.role || 'member', isActive: p.is_active ?? true, updatedAt: new Date(p.updated_at), email: p.email, phone: p.phone, schedule: p.schedule, bio: p.bio })));
        if (chs.length > 0) setActiveChannel(chs[0]);
      } catch (error) { console.error('Error init:', error); } finally { setIsLoading(false); }
    };
    init();
  }, []);

  useEffect(() => {
    if (!activeChannel || activeChannel.id.length < 10) return;
    const loadMessages = async () => { try { const msgs = await repository.getMessages(activeChannel.id); setMessages(msgs.reverse()); } catch (e) { setMessages([]); } };
    loadMessages();
  }, [activeChannel]);

  const sendMessage = async (content: string, parentId?: string | null, fileProps?: { url: string, type: 'image' | 'file' | 'audio' | 'video', name: string }) => {
    if (!activeChannel || !currentUser) return;
    const optimisticMsg: Message = { id: Snowflake.generate(), content, userId: currentUser.id, channelId: activeChannel.id, parentId: parentId || null, isEncrypted: true, isAiGenerated: false, insertedAt: new Date(), user: currentUser, fileUrl: fileProps?.url, fileType: fileProps?.type, fileName: fileProps?.name };
    setMessages(prev => [...prev, optimisticMsg]);
    try {
      const savedMsg = await repository.sendMessage({ content: EncryptionService.encrypt(content), userId: currentUser.id, channelId: activeChannel.id, parentId: parentId || null, isEncrypted: true, isAiGenerated: false, fileUrl: fileProps?.url, fileType: fileProps?.type, fileName: fileProps?.name });
      if (socketRef.current?.connected) socketRef.current.emit('new-message', savedMsg);
      setMessages(prev => prev.map(m => (m.id === optimisticMsg.id ? savedMsg : m)));
    } catch (error) { setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id)); }
  };

  const uploadFile = async (file: File, type: 'image' | 'file' | 'audio' | 'video'): Promise<string | null> => {
    try {
      if (file.size > 50 * 1024 * 1024) { showAlert({ title: 'Archivo demasiado grande', message: 'Límite 50MB.', type: 'error' }); return null; }
      const filePath = `${type}s/${Snowflake.generate()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('chat-attachments').upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('chat-attachments').getPublicUrl(filePath);
      return publicUrl;
    } catch (error) { return null; }
  };

  const updateMessage = async (id: string, content: string) => {
    if (!activeChannel) return;
    try {
      const encrypted = EncryptionService.encrypt(content);
      await repository.updateMessage(id, encrypted);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, content: encrypted } : m));
      if (socketRef.current) socketRef.current.emit('update-message', { id, content: encrypted, channelId: activeChannel.id });
    } catch (error) {}
  };

  const deleteMessage = async (id: string) => {
    if (!activeChannel) return;
    const msg = messages.find(m => m.id === id);
    if (!msg) return;
    setMessages(prev => prev.filter(m => m.id !== id));
    try {
      await repository.deleteMessage(id);
      if (socketRef.current) socketRef.current.emit('delete-message', { id, channelId: activeChannel.id });
    } catch (error) { setMessages(prev => [...prev, msg].sort((a,b) => a.insertedAt.getTime() - b.insertedAt.getTime())); }
  };

  const toggleReaction = async (messageId: string, emoji: string) => {
    if (!activeChannel || !currentUser) return;
    try {
      await repository.toggleReaction(messageId, currentUser.id, emoji);
      if (socketRef.current) socketRef.current.emit('message-reaction', { messageId, userId: currentUser.id, emoji, channelId: activeChannel.id });
      setMessages(prev => prev.map(m => {
        if (m.id !== messageId) return m;
        const reactions = m.reactions || [];
        const existingIndex = reactions.findIndex(r => r.userId === currentUser.id && r.emoji === emoji);
        if (existingIndex > -1) { const nr = [...reactions]; nr.splice(existingIndex, 1); return { ...m, reactions: nr }; }
        return { ...m, reactions: [...reactions, { id: 'temp-'+Date.now(), messageId, userId: currentUser.id, emoji }] };
      }));
    } catch (error) {}
  };

  const signOut = async () => {
    try {
      if (presenceChannelRef.current) await supabase.removeChannel(presenceChannelRef.current);
      if (socketRef.current) socketRef.current.disconnect();
      await supabase.auth.signOut();
    } catch (e) {}
  };

  const createChannel = async (name: string, slug: string) => {
    const newChannel: Channel = { id: Snowflake.generate(), name, slug, description: '', isPrivate: false, type: 'public', insertedAt: new Date() };
    const { error } = await supabase.from('channels').insert(newChannel);
    if (!error) { 
      await supabase.from('channel_members').insert({ channel_id: newChannel.id, user_id: currentUser?.id });
      setChannels(prev => [...prev, newChannel]); 
      setActiveChannel(newChannel); 
    }
  };

  const deleteChannel = async (id: string) => {
    try {
      if (socketRef.current?.connected) socketRef.current.emit('delete-channel', { id });
      await repository.deleteChannel(id);
      setChannels(prev => prev.filter(c => c.id !== id));
      setMessages(prev => prev.filter(m => m.channelId !== id));
      if (activeChannel?.id === id) {
        const remaining = channelsRef.current.filter(c => (c.type === 'public' || !c.type) && c.id !== id);
        setActiveChannel(remaining.length > 0 ? remaining[0] : null);
      }
    } catch (error) { showAlert({ title: 'Error', message: 'No se pudo eliminar el canal.', type: 'error' }); }
  };

  const openDM = async (targetUserId: string) => {
    if (!currentUser || targetUserId === currentUser.id) return;
    try {
      const dmChannel = await repository.getOrCreateDM(currentUser.id, targetUserId);
      setChannels(prev => (prev.some(c => c.id === dmChannel.id) ? prev : [...prev, dmChannel]));
      setActiveChannel(dmChannel);
      if (socketRef.current) {
        socketRef.current.emit('join-channel', dmChannel.id);
        socketRef.current.emit('new-dm', { channel: dmChannel, targetUserId });
      }
    } catch (error: any) { showAlert({ title: 'Error de Conexión', message: 'No se pudo abrir el chat privado.', type: 'error' }); }
  };

  const initiateCall = async (targetUserId: string) => {
    if (!currentUser || !activeChannel) return;
    const partner = users.find(u => u.id === targetUserId);
    if (!partner) return;
    setCallPartner(partner);
    setCallState('calling');
    setCallChannelId(activeChannel.id);
    playRingtone();
    if (socketRef.current?.connected) {
      socketRef.current.emit('initiate-call', { targetUserId, caller: currentUser, channelId: activeChannel.id });
    }
    await setupWebRTC(true, targetUserId);
  };

  const acceptCall = async () => {
    if (!currentUser || !callPartner || !callChannelId) return;
    setCallState('active');
    stopRingtone();
    await setupWebRTC(false, callPartner.id);
    if (socketRef.current?.connected) {
      socketRef.current.emit('accept-call', { callerId: callPartner.id, receiverId: currentUser.id, channelId: callChannelId });
    }
  };

  const rejectCall = () => {
    if (!currentUser || !callPartner || !callChannelId) return;
    setCallState('idle');
    setCallPartner(null);
    stopRingtone();
    if (socketRef.current?.connected) {
      socketRef.current.emit('reject-call', { callerId: callPartner.id, channelId: callChannelId });
    }
  };

  const toggleMic = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    if (localStreamRef.current) localStreamRef.current.getAudioTracks().forEach(track => track.enabled = !newState);
    socketRef.current?.emit('call-status-changed', { userId: currentUser?.id, isMuted: newState, channelId: callChannelIdRef.current });
  };

  const endCall = () => {
    const cid = callChannelId;
    cleanupWebRTC();
    setCallState('idle');
    setCallPartner(null);
    setCallChannelId(null);
    stopRingtone();
    if (socketRef.current?.connected) socketRef.current.emit('end-call', { channelId: cid });
  };

  const confirmAction = (config: { title: string, message: string, onConfirm: () => void, type?: 'danger' | 'info' }) => {
    setModal({ isOpen: true, title: config.title, message: config.message, onConfirm: config.onConfirm, type: config.type || 'info', isConfirm: true });
  };

  const showAlert = (config: { title: string, message: string, type?: 'error' | 'info' }) => {
    setModal({ isOpen: true, title: config.title, message: config.message, type: config.type || 'info', isConfirm: false });
  };

  return (
    <ChatContext.Provider value={{ 
      messages, channels, activeChannel, setActiveChannel, sendMessage, updateMessage, deleteMessage, toggleReaction, uploadFile, createChannel, deleteChannel, openDM, 
      initiateCall, acceptCall, rejectCall, endCall, toggleMic, callState, callPartner,
      isMuted, isPartnerMuted, localVolumes, remoteVolumes,
      confirmAction, showAlert, signOut, isLoading, currentUser, unreadCounts, onlineUsers,
      users: users.map(u => ({ ...u, status: onlineUsers.has(u.id) ? 'online' : 'offline' }))
    }}>
      {children}
      <audio ref={remoteAudioRef} autoPlay playsInline style={{ display: 'none' }} />

      {callState !== 'idle' && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" />
          <div className="relative w-full max-w-2xl flex flex-col items-center gap-12 animate-in zoom-in-95">
             <div className="grid grid-cols-2 gap-8 w-full">
                {/* Tú */}
                <div className="flex flex-col items-center gap-6 group">
                   <div className="relative">
                      <div className={`w-32 h-32 rounded-full bg-slate-800 flex items-center justify-center font-black text-3xl text-white shadow-2xl border-4 transition-all duration-300 ${localVolumes.reduce((a,b)=>a+b,0) > 20 ? 'border-emerald-500 scale-105 shadow-[0_0_30px_rgba(16,185,129,0.3)]' : 'border-white/10'}`}>
                         {currentUser?.avatarUrl ? <img src={currentUser.avatarUrl} className="w-full h-full object-cover rounded-full" /> : currentUser?.username[0].toUpperCase()}
                      </div>
                      <div className={`absolute -bottom-2 right-0 p-2 rounded-full border-4 border-black ${isMuted ? 'bg-red-500' : 'bg-emerald-500'} shadow-lg z-10`}>
                         {isMuted ? <MicOff size={16} className="text-white" /> : <Mic size={16} className="text-white" />}
                      </div>
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-end gap-[2px] h-6 w-20 justify-center">
                        {localVolumes.map((v, i) => (
                          <div key={i} className="w-1 bg-emerald-500 rounded-full transition-all duration-75" style={{ height: isMuted ? '4px' : `${4 + v}%`, opacity: v > 5 ? 1 : 0.2 }} />
                        ))}
                      </div>
                   </div>
                   <div className="text-center mt-4">
                      <span className="text-sm font-black text-white uppercase tracking-widest">Tú</span>
                      <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">{isMuted ? 'Silenciado' : 'Micrófono Activo'}</p>
                   </div>
                </div>
                {/* Partner */}
                <div className="flex flex-col items-center gap-6 group">
                   <div className="relative">
                      <div className={`w-32 h-32 rounded-full bg-slate-800 flex items-center justify-center font-black text-3xl text-white shadow-2xl border-4 transition-all duration-300 ${remoteVolumes.reduce((a,b)=>a+b,0) > 20 ? 'border-indigo-500 scale-105 shadow-[0_0_30px_rgba(99,102,241,0.3)]' : 'border-white/10'}`}>
                         {callPartner?.avatarUrl ? <img src={callPartner.avatarUrl} className="w-full h-full object-cover rounded-full" /> : callPartner?.username[0].toUpperCase()}
                      </div>
                      <div className={`absolute -bottom-2 right-0 p-2 rounded-full border-4 border-black ${isPartnerMuted ? 'bg-red-500' : 'bg-emerald-500'} shadow-lg z-10`}>
                         {isPartnerMuted ? <MicOff size={16} className="text-white" /> : <Mic size={16} className="text-white" />}
                      </div>
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-end gap-[2px] h-6 w-20 justify-center">
                        {remoteVolumes.map((v, i) => (
                          <div key={i} className="w-1 bg-indigo-500 rounded-full transition-all duration-75" style={{ height: isPartnerMuted ? '4px' : `${4 + v}%`, opacity: v > 5 ? 1 : 0.2 }} />
                        ))}
                      </div>
                   </div>
                   <div className="text-center mt-4">
                      <span className="text-sm font-black text-white uppercase tracking-widest">{callPartner?.username}</span>
                      <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">{isPartnerMuted ? 'Silenciado' : 'Escuchando...'}</p>
                   </div>
                </div>
             </div>
             <div className="flex items-center gap-8 bg-black/40 p-6 rounded-[32px] border border-white/10 backdrop-blur-md shadow-2xl">
                {callState === 'incoming' ? (
                   <>
                      <button onClick={rejectCall} className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center text-white shadow-lg hover:bg-red-600 transition-all hover:scale-110 active:scale-95 shadow-red-500/20"><PhoneOff size={28} /></button>
                      <button onClick={acceptCall} className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg hover:bg-emerald-600 transition-all hover:scale-110 active:scale-95 shadow-emerald-500/40"><Phone size={28} /></button>
                   </>
                ) : (
                   <>
                      <button onClick={toggleMic} className={`w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95 shadow-lg ${isMuted ? 'bg-red-500 text-white shadow-red-500/20' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}>{isMuted ? <MicOff size={24} /> : <Mic size={24} />}</button>
                      <button onClick={endCall} className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center text-white shadow-lg hover:bg-red-600 transition-all hover:scale-110 active:scale-95 shadow-red-500/40"><PhoneOff size={28} /></button>
                      <button className="w-14 h-14 rounded-full bg-slate-700 text-slate-200 flex items-center justify-center hover:bg-slate-600 transition-all hover:scale-110 active:scale-95"><Video size={24} /></button>
                   </>
                )}
             </div>
             <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Conexión Encriptada E2EE</span>
             </div>
          </div>
        </div>
      )}

      {modal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 animate-in fade-in duration-200">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModal(prev => ({ ...prev, isOpen: false }))} />
           <div className="relative bg-[#2b2d31] w-full max-w-md rounded-3xl border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className={`h-1.5 w-full ${modal.type === 'danger' || modal.type === 'error' ? 'bg-red-500' : 'bg-indigo-500'}`} />
              <div className="p-8">
                 <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-2xl ${modal.type === 'danger' || modal.type === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-indigo-500/10 text-indigo-400'}`}>
                       {modal.type === 'danger' || modal.type === 'error' ? <AlertTriangle size={24} /> : <Info size={24} />}
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                       <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">{modal.title}</h3>
                       <p className="text-slate-400 text-sm leading-relaxed font-medium">{modal.message}</p>
                    </div>
                    <button onClick={() => setModal(prev => ({ ...prev, isOpen: false }))} className="p-2 text-slate-500 hover:text-white transition-colors"><X size={20}/></button>
                 </div>
                 <div className="flex gap-3 mt-8">
                    {modal.isConfirm ? (
                       <>
                          <button onClick={() => setModal(prev => ({ ...prev, isOpen: false }))} className="flex-1 py-3 rounded-xl text-slate-400 hover:bg-white/5 font-black uppercase text-[11px] transition-all tracking-widest">Cancelar</button>
                          <button onClick={() => { modal.onConfirm?.(); setModal(prev => ({ ...prev, isOpen: false })); }} className={`flex-1 py-3 rounded-xl text-white font-black uppercase text-[11px] shadow-lg active:scale-95 transition-all tracking-widest ${modal.type === 'danger' ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20'}`}>Confirmar</button>
                       </>
                    ) : (
                       <button onClick={() => setModal(prev => ({ ...prev, isOpen: false }))} className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-[11px] shadow-lg active:scale-95 transition-all tracking-widest shadow-indigo-500/20">Entendido</button>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within a ChatProvider');
  return context;
};
