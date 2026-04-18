'use client';

import React, { useState, useRef, useEffect } from 'react';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { 
  Send, Hash, Search, Users, Image as LucideImage, 
  Lock, AlertTriangle, MessageSquare, ChevronRight, Layers,
  Volume2, Activity, Mic, MicOff, PhoneOff, Trash2, Pencil, X, Check, Smile, Paperclip, FileText, Download, Play, Pause, Trash, Maximize2, ExternalLink, Video, File as FileIcon, Camera, Info, Code, Copy, Phone
} from 'lucide-react';
import { useChat } from './ChatProvider';
import { EncryptionService } from '@/lib/security';
// @ts-ignore
import MicRecorder from 'mic-recorder-to-mp3';

interface ChatRoomProps {
  isHuddleActive?: boolean;
  setIsHuddleActive?: (active: boolean) => void;
}

interface PendingFile {
  file: File;
  preview: string;
  type: 'image' | 'file' | 'audio' | 'video';
}

interface PreviewState {
  url: string;
  type: 'image' | 'file' | 'audio' | 'video';
  name: string;
}

interface DownloadRenameState {
  url: string;
  oldName: string;
  type: string;
}

const MessageContent = ({ content, isEncrypted }: { content: string, isEncrypted: boolean }) => {
  const [copied, setCopied] = useState(false);
  const decrypted = isEncrypted ? EncryptionService.decrypt(content) : content;
  const parts = decrypted.split(/(```[\s\S]*?```)/g);

  const copyToClipboard = (text: string) => {
    const code = text.replace(/```/g, '').trim();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-1">
      {parts.map((part, i) => {
        if (part.startsWith('```')) {
          const codeContent = part.replace(/```/g, '').trim();
          return (
            <div key={i} className="group/code relative my-3">
              <pre className="bg-[#1e1f22] p-4 rounded-xl border border-white/5 font-mono text-[11px] text-indigo-300 overflow-x-auto shadow-inner leading-relaxed">
                <code className="whitespace-pre">{codeContent}</code>
              </pre>
              <button 
                onClick={() => copyToClipboard(part)}
                className={`absolute top-2 right-2 p-2 rounded-lg transition-all shadow-lg flex items-center gap-2 ${copied ? 'bg-emerald-500 text-white opacity-100' : 'bg-indigo-600/80 hover:bg-indigo-500 text-white opacity-0 group-hover/code:opacity-100'}`}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span className="text-[9px] font-black uppercase">{copied ? 'Copiado' : 'Copiar Código'}</span>
              </button>
            </div>
          );
        }
        return part.trim() ? <p key={i} className="text-slate-300 text-sm leading-relaxed break-words font-medium whitespace-pre-wrap">{part}</p> : null;
      })}
    </div>
  );
};

export default function ChatRoom({ isHuddleActive, setIsHuddleActive }: ChatRoomProps) {
  const { 
    messages, activeChannel, sendMessage, updateMessage, deleteMessage, 
    toggleReaction, uploadFile, currentUser, users, openDM, 
    confirmAction, showAlert, initiateCall, callState 
  } = useChat();
  const [input, setInput] = useState('');
  const [isVideoActive, setIsVideoActive] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);
  const [securityAlert, setSecurityAlert] = useState<string | null>(null);
  const [showUserList, setShowUserList] = useState(true);
  
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [pendingFile, setPendingFile] = useState<PendingFile | null>(null);
  const [activePreview, setActivePreview] = useState<PreviewState | null>(null);
  const [downloadRename, setDownloadRename] = useState<DownloadRenameState | null>(null);
  const [newName, setNewName] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  const recorderRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    recorderRef.current = new MicRecorder({ bitRate: 192, sampleRate: 44100 });
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (editingId && editTextareaRef.current) {
      editTextareaRef.current.style.height = 'auto';
      editTextareaRef.current.style.height = `${editTextareaRef.current.scrollHeight}px`;
    }
  }, [editInput, editingId]);

  const handleSend = async () => {
    if (!input.trim() && !pendingFile) return;
    setIsUploading(true);
    try {
      let fileData = undefined;
      if (pendingFile) {
        const url = await uploadFile(pendingFile.file, pendingFile.type);
        if (url) fileData = { url, type: pendingFile.type, name: pendingFile.file.name };
      }
      await sendMessage(input.trim() || (pendingFile ? `Envió un ${pendingFile.type}` : ''), null, fileData);
      setInput('');
      setPendingFile(null);
    } catch (error: any) {
      setSecurityAlert(`ERROR: ${error.message}`);
    } finally { setIsUploading(false); }
  };

  const handleStartEdit = (m: any) => {
    setEditingId(m.id);
    setEditInput(m.isEncrypted ? EncryptionService.decrypt(m.content) : m.content);
    setShowEmojiPicker(null);
  };

  const handleUpdate = async (id: string) => {
    if (!editInput.trim()) return;
    await updateMessage(id, editInput);
    setEditingId(null);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const wrapWithCode = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const selected = val.substring(start, end);
    const newVal = val.substring(0, start) + "\n```\n" + (selected || "tu_codigo_aqui") + "\n```\n" + val.substring(end);
    setInput(newVal);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + 5, start + 5 + (selected.length || 15));
    }, 10);
  };

  const triggerUniversalFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = "*/*";
      fileInputRef.current.click();
    }
  };

  const startRecording = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
      await recorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(p => p + 1), 1000);
    } catch { 
      showAlert({ title: 'Acceso Denegado', message: 'No se pudo acceder al micrófono. Por favor, revisa los permisos de tu navegador.', type: 'error' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let type: any = 'file';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';
    else if (file.type.startsWith('audio/')) type = 'audio';
    const reader = new FileReader();
    reader.onloadend = () => setPendingFile({ file, type, preview: type === 'image' ? reader.result as string : '' });
    if (type === 'image') reader.readAsDataURL(file);
    else setPendingFile({ file, type, preview: '' });
  };

  const stopRecording = async () => {
    if (!isRecording) return;
    setIsRecording(false);
    clearInterval(timerRef.current);
    setIsUploading(true);
    try {
      const [buffer] = await recorderRef.current.stop().getMp3();
      const file = new window.File(buffer, `grabacion-${Date.now()}.mp3`, { type: 'audio/mpeg' });
      setPendingFile({ file, type: 'audio', preview: '' });
    } catch { 
      showAlert({ title: 'Error de Grabación', message: 'Hubo un problema al procesar el audio.', type: 'error' });
    }
    finally { setIsUploading(false); }
  };

  const triggerDownload = (e: any, url: string, oldName: string, type: string) => {
    e.preventDefault(); e.stopPropagation();
    setDownloadRename({ url, oldName, type });
    const baseName = oldName.split('.')[0];
    const ext = type === 'audio' ? 'mp3' : type === 'video' ? 'mp4' : type === 'image' ? 'png' : oldName.split('.').pop() || 'file';
    setNewName(`${baseName}.${ext}`);
  };

  const executeDownload = async () => {
    if (!downloadRename) return;
    try {
      const response = await fetch(downloadRename.url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = newName || downloadRename.oldName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      setDownloadRename(null);
    } catch { 
      showAlert({ title: 'Error de Descarga', message: 'No se pudo descargar el archivo.', type: 'error' });
    }
  };

  const getGroupedReactions = (reactions: any[] = []) => {
    const groups: Record<string, { count: number, hasMe: boolean }> = {};
    reactions.forEach(r => {
      if (!groups[r.emoji]) groups[r.emoji] = { count: 0, hasMe: false };
      groups[r.emoji].count++;
      if (r.userId === currentUser?.id) groups[r.emoji].hasMe = true;
    });
    return groups;
  };

  if (!activeChannel) return <main className="flex-1 flex items-center justify-center bg-[#313338] text-slate-500 uppercase tracking-widest text-[10px]">Selecciona un canal</main>;

  return (
    <div className="flex-1 flex min-w-0 overflow-hidden relative">
      <main className={`flex-1 flex flex-col bg-[#313338] relative min-w-0 transition-all duration-500 ${activePreview || downloadRename ? 'blur-md grayscale-[0.3] pointer-events-none' : ''}`}>
        <header className="h-12 flex items-center justify-between px-4 border-b border-black/20 z-10 bg-[#313338]/95 backdrop-blur shrink-0">
          <div className="flex items-center gap-2 overflow-hidden">
            {activeChannel?.type === 'direct' ? (
              <Users className="text-indigo-400" size={18} />
            ) : (
              <Hash className="text-slate-400" size={18} />
            )}
            <h1 className="font-bold text-white text-sm truncate">
              {activeChannel?.type === 'direct' 
                ? users.find(u => u.id !== currentUser?.id && activeChannel.slug.includes(u.id))?.username || 'Chat Privado'
                : `#${activeChannel?.slug}`}
            </h1>
          </div>

          <div className="flex items-center gap-1 text-slate-400">
            <button 
              onClick={() => {
                if (activeChannel?.type === 'direct') {
                  const partnerId = activeChannel.slug.split(':').find(id => id !== 'dm' && id !== currentUser?.id);
                  if (partnerId) initiateCall(partnerId);
                } else {
                  setIsHuddleActive?.(!isHuddleActive);
                }
              }}
              className={`p-2 rounded-lg transition-all flex items-center justify-center hover:bg-white/5 ${callState !== 'idle' || isHuddleActive ? 'text-red-500' : 'text-emerald-500'}`}
              title="realizar llamada"
            >
              <Phone size={18} fill={callState !== 'idle' || isHuddleActive ? "currentColor" : "none"} />
            </button>
            <button 
              onClick={() => setIsVideoActive(!isVideoActive)}
              className={`p-2 rounded-lg transition-all flex items-center justify-center hover:bg-white/5 ${isVideoActive ? 'text-red-500' : 'text-emerald-500'}`}
              title="Realizar Video llamada"
            >
              <Video size={20} fill={isVideoActive ? "currentColor" : "none"} />
            </button>
            <div className="w-[1px] h-6 bg-white/10 mx-1" />
            <button onClick={() => setShowUserList(!showUserList)} className={`p-2 rounded-lg transition-all ${showUserList ? 'bg-indigo-500/20 text-indigo-400' : 'hover:bg-white/5 hover:text-white'}`} title="Lista de usuarios"><Users size={20} /></button>
          </div>
        </header>

        <ScrollArea.Root className="flex-1 overflow-hidden group/scroll">
          <ScrollArea.Viewport ref={scrollRef} className="h-full w-full [&>div]:!block">
            <div className="flex flex-col justify-end min-h-full py-8">
              {messages.map((m) => (
                <div key={m.id} className="group px-4 py-2 hover:bg-slate-800/40 transition-all relative flex gap-4 border-l-2 border-transparent hover:border-indigo-500/30">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-black text-white shadow-inner overflow-hidden shrink-0">
                    {m.user?.avatarUrl ? <img src={m.user.avatarUrl} className="w-full h-full object-cover" /> : m.user?.username?.[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-black text-xs text-indigo-400 tracking-tight">{m.user?.username || 'Sistema'}</span>
                      <span className="text-[9px] text-slate-500 font-black">{m.insertedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="mt-1">
                      {m.fileUrl && (
                        <div className="max-w-md mb-2">
                          {m.fileType === 'image' ? (
                            <div className="rounded-xl overflow-hidden border border-white/10 shadow-2xl relative group/media cursor-pointer" onClick={() => setActivePreview({ url: m.fileUrl!, type: 'image', name: m.fileName || 'Imagen' })}>
                              <img src={m.fileUrl} className="w-full h-auto max-h-[300px] object-cover" /><div className="absolute inset-0 bg-black/40 opacity-0 group-hover/media:opacity-100 transition-opacity flex items-center justify-center"><Maximize2 className="text-white" size={32} /></div>
                            </div>
                          ) : m.fileType === 'video' ? (
                            <div className="rounded-xl overflow-hidden border border-white/10 shadow-2xl relative group/media cursor-pointer" onClick={() => setActivePreview({ url: m.fileUrl!, type: 'video', name: m.fileName || 'Vídeo' })}>
                              <video src={m.fileUrl} className="w-full h-auto max-h-[300px]" /><div className="absolute inset-0 bg-black/40 flex items-center justify-center"><Play className="text-white fill-white" size={32} /></div>
                            </div>
                          ) : m.fileType === 'audio' ? (
                            <div className="bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-2xl flex items-center gap-3 cursor-pointer" onClick={() => setActivePreview({ url: m.fileUrl!, type: 'audio', name: m.fileName || 'Audio' })}>
                              <Volume2 className="text-indigo-400" size={20} /><span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Nota de voz</span>
                            </div>
                          ) : (
                            <div className="bg-slate-700/30 border border-white/5 p-3 rounded-xl flex items-center gap-3 cursor-pointer hover:bg-slate-700/50 transition-all" onClick={() => setActivePreview({ url: m.fileUrl!, type: 'file', name: m.fileName || 'Documento' })}>
                              <FileIcon className="text-indigo-400" size={20} /><div className="flex-1 min-w-0 text-xs font-bold text-slate-200 truncate">{m.fileName}</div><Info size={14} className="text-slate-500" />
                            </div>
                          )}
                        </div>
                      )}
                      {editingId === m.id ? (
                        <div className="mt-1 flex flex-col gap-2 bg-slate-900/50 p-3 rounded-xl border border-indigo-500/30">
                          <textarea ref={editTextareaRef} value={editInput} onChange={e => setEditInput(e.target.value)} className="bg-transparent border-none outline-none text-slate-200 text-sm font-medium w-full resize-none overflow-hidden" autoFocus onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleUpdate(m.id); } if (e.key === 'Escape') setEditingId(null); }} />
                          <div className="flex gap-2 justify-end pt-2 border-t border-white/5"><button onClick={() => setEditingId(null)} className="p-1.5 hover:bg-white/5 text-slate-500 rounded-md transition-all"><X size={14} /></button><button onClick={() => handleUpdate(m.id)} className="p-1.5 bg-indigo-600 text-white rounded-md transition-all shadow-lg"><Check size={14} /></button></div>
                        </div>
                      ) : <MessageContent content={m.content} isEncrypted={m.isEncrypted} />}
                      {m.reactions && m.reactions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">{Object.entries(getGroupedReactions(m.reactions)).map(([emoji, data]) => (<button key={emoji} onClick={() => toggleReaction(m.id, emoji)} className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold transition-all border ${data.hasMe ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-slate-700/40 border-white/5 text-slate-400 hover:border-white/20'}`}><span>{emoji}</span><span className="text-[10px] opacity-80">{data.count}</span></button>))}</div>
                      )}
                    </div>
                  </div>
                  <div className="absolute top-2 right-4 hidden group-hover:flex items-center gap-1 bg-[#2b2d31] border border-black/20 rounded-lg p-1 shadow-xl z-30">
                    {m.fileUrl && <button onClick={(e) => triggerDownload(e, m.fileUrl!, m.fileName || 'archivo', m.fileType || 'file')} className="p-1.5 hover:bg-indigo-500/20 text-slate-400 hover:text-indigo-400 rounded-md transition-all" title="Descargar"><Download size={14} /></button>}
                    <button onClick={() => setShowEmojiPicker(m.id)} className="p-1.5 hover:bg-white/5 text-slate-400 rounded-md"><Smile size={14} /></button>
                    {currentUser?.id === m.userId && (
                      <>
                        {!editingId && <button onClick={() => handleStartEdit(m)} className="p-1.5 hover:bg-white/5 text-slate-400 hover:text-white rounded-md transition-all"><Pencil size={14} /></button>}
                        <button 
                          onClick={() => { 
                            confirmAction({
                              title: 'Eliminar Mensaje',
                              message: '¿Estás seguro de que deseas borrar este mensaje? Esta acción no se puede deshacer.',
                              type: 'danger',
                              onConfirm: () => deleteMessage(m.id)
                            });
                          }} 
                          className="p-1.5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-md"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar className="flex select-none touch-none p-0.5 bg-black/5 transition-colors data-[orientation=vertical]:w-2.5" orientation="vertical"><ScrollArea.Thumb className="flex-1 bg-slate-600/30 rounded-full hover:bg-slate-600/50 transition-colors" /></ScrollArea.Scrollbar>
        </ScrollArea.Root>

        <div className="px-4 pb-6 shrink-0 z-20">
          {pendingFile && (
            <div className="mb-3 p-2 bg-[#2b2d31] rounded-xl border border-indigo-500/30 shadow-2xl flex items-center gap-3 relative animate-in slide-in-from-bottom-2">
               <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center shrink-0">{pendingFile.type === 'image' ? <img src={pendingFile.preview} className="w-full h-full object-cover" /> : pendingFile.type === 'video' ? <Video className="text-indigo-400" /> : pendingFile.type === 'audio' ? <Mic className="text-indigo-400" /> : <FileIcon className="text-indigo-400" />}</div>
               <div className="flex-1 min-w-0 text-xs font-bold text-white truncate">{pendingFile.file.name}</div>
               <button onClick={() => setPendingFile(null)} className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg"><X size={16} /></button>
            </div>
          )}
          {isRecording && <div className="mb-3 p-4 bg-indigo-600 rounded-xl flex items-center justify-between shadow-2xl animate-pulse text-white text-[10px] font-black uppercase tracking-widest"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-400 animate-ping" /> Grabando: {recordingTime}s</div><button onClick={stopRecording} className="bg-white text-indigo-600 px-4 py-1 rounded-full">Listo</button></div>}
          
          <div className="bg-[#383a40] rounded-xl p-2 shadow-2xl border border-white/5 flex flex-col gap-2 focus-within:border-indigo-500/30 transition-all">
            <textarea ref={textareaRef} rows={1} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown} placeholder="Escribe un mensaje o pega código..." className="w-full bg-transparent border-none outline-none text-slate-200 text-sm p-2 resize-none max-h-[200px]" />
            <div className="flex items-center justify-between border-t border-white/5 pt-2 px-1">
              <div className="flex items-center gap-1">
                <button type="button" onClick={triggerUniversalFileSelect} className="p-2 text-slate-400 hover:text-white transition-all"><Paperclip size={20} /></button>
                <button type="button" onClick={() => alert('Vídeo directo pendiente')} className="p-2 text-slate-400 hover:text-white transition-all"><Video size={20} /></button>
                <button type="button" onClick={startRecording} className={`p-2 transition-all ${isRecording ? 'text-red-400' : 'text-slate-400 hover:text-white'}`}><Mic size={20} /></button>
                <button type="button" onClick={wrapWithCode} className="p-2 text-slate-400 hover:text-indigo-400 transition-all"><Code size={20} /></button>
              </div>
              <button onClick={handleSend} disabled={isUploading || (!input.trim() && !pendingFile)} className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-all shadow-lg active:scale-95"><Send size={18} /></button>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          </div>
        </div>
      </main>

      {showUserList && (
        <aside className="w-64 bg-[#2b2d31] border-l border-black/20 flex flex-col shrink-0 animate-in slide-in-from-right-2 duration-300">
          <header className="h-12 flex items-center px-4 border-b border-black/10 bg-black/5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              {activeChannel?.type === 'direct' ? 'Participantes del Chat' : `Operadores en Red — ${users.length}`}
            </span>
          </header>
          <ScrollArea.Root className="flex-1 overflow-hidden">
            <ScrollArea.Viewport className="h-full px-3 py-4">
              <div className="space-y-4">
                {users
                  .filter(user => {
                    // Si es un DM, solo mostrar a los 2 involucrados
                    if (activeChannel?.type === 'direct') {
                      return activeChannel.slug.includes(user.id);
                    }
                    // Si es público, mostrar a todos
                    return true;
                  })
                  .sort((a, b) => (a.status === 'online' ? -1 : 1))
                  .map(user => (
                    <div 
                      key={user.id} 
                      onClick={() => user.id !== currentUser?.id && openDM(user.id)}
                      className={`flex items-center gap-3 p-2 rounded-xl transition-all cursor-pointer group ${user.id === currentUser?.id ? 'cursor-default' : 'hover:bg-white/5'} ${user.status === 'online' ? 'opacity-100' : 'opacity-40 grayscale-[0.5]'}`}
                    >
                      <div className="relative">
                        <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-black text-xs text-white border border-white/5 shadow-lg overflow-hidden group-hover:scale-105 transition-transform">
                          {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover" /> : user.username[0].toUpperCase()}
                        </div>
                        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#2b2d31] ${user.status === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-500'}`} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-slate-200 truncate uppercase tracking-tight group-hover:text-indigo-400 transition-colors">{user.username}</span>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{user.status === 'online' ? 'Activo' : 'Desconectado'}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </ScrollArea.Viewport>
          </ScrollArea.Root>
        </aside>
      )}

      {activePreview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-black/60" onClick={() => setActivePreview(null)} />
           <div className="relative z-[110] w-[90vw] h-[85vh] flex flex-col items-center justify-center p-4">
              <div className="absolute top-0 right-0 flex gap-3 mb-4 -translate-y-full pb-4"><button onClick={(e) => { triggerDownload(e, activePreview.url, activePreview.name, activePreview.type); setActivePreview(null); }} className="p-3 bg-white/10 hover:bg-indigo-600 text-white rounded-full transition-all flex items-center gap-2 px-6 shadow-2xl backdrop-blur-md"><Download size={20}/><span className="text-xs font-black uppercase text-[10px]">Descargar</span></button><a href={activePreview.url} target="_blank" className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all shadow-2xl backdrop-blur-md" title="Pantalla completa"><ExternalLink size={24}/></a><button onClick={() => setActivePreview(null)} className="p-3 bg-white/10 hover:bg-red-500 text-white rounded-full transition-all shadow-2xl backdrop-blur-md"><X size={24}/></button></div>
              <div className="w-full h-full flex items-center justify-center">{activePreview.type === 'image' ? <img src={activePreview.url} className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" /> : activePreview.type === 'video' ? <video src={activePreview.url} controls autoPlay className="max-w-full max-h-full rounded-lg shadow-2xl" /> : activePreview.type === 'audio' ? <div className="bg-[#2b2d31] p-10 rounded-3xl border border-white/10 shadow-2xl flex flex-col items-center gap-6 animate-in zoom-in-95"><Volume2 size={48} className="text-indigo-400 animate-pulse" /><audio src={activePreview.url} controls autoPlay className="filter invert" /></div> : <iframe src={activePreview.url} className="w-full h-full bg-white rounded-xl shadow-2xl" />}</div>
           </div>
        </div>
      )}

      {downloadRename && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center animate-in zoom-in-95">
           <div className="absolute inset-0 bg-black/80" onClick={() => setDownloadRename(null)} />
           <div className="relative bg-[#2b2d31] p-8 rounded-3xl border border-indigo-500/30 shadow-2xl w-96 flex flex-col gap-6">
              <div className="flex items-center gap-3"><Download className="text-indigo-400" /><h3 className="text-white font-black uppercase text-sm">Guardar Archivo</h3></div>
              <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500/50 transition-all" onKeyDown={e => e.key === 'Enter' && executeDownload()} />
              <div className="flex gap-3"><button onClick={() => setDownloadRename(null)} className="flex-1 p-3 rounded-xl text-slate-400 hover:bg-white/5 font-bold text-[10px] uppercase">Cancelar</button><button onClick={executeDownload} className="flex-1 p-3 rounded-xl bg-indigo-600 text-white font-black uppercase text-[10px] hover:bg-indigo-500">Confirmar</button></div>
           </div>
        </div>
      )}
    </div>
  );
}
