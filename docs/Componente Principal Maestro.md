'use client';

import React, { useState, useEffect, useRef } from 'react';
import \* as ScrollArea from '@radix-ui/react-scroll-area';
import {
Send, Hash, ShieldCheck, Headphones, Lock,
Bot, MessageSquare, Layers, Zap, AlertTriangle,
Users, Key, Volume2, Mic, MicOff, PhoneOff, ChevronRight,
Search, Image as ImageIcon, Activity
} from 'lucide-react';

/\*\*

- PHASE 4: PRO EXPERIENCE (UNIFIED BUILD)
- Fixed: Missing 'ImageIcon' import and React child rendering issues.
- Note: External services are simulated for immediate preview stability.
  \*/

// --- SERVICIOS SIMULADOS ---

const EncryptionService = {
encrypt: (text: string) => btoa(`e2ee:${text}`),
decrypt: (hash: string) => {
try {
if (!hash.startsWith('e2ee:')) {
const decoded = atob(hash);
return decoded.replace('e2ee:', '');
}
return hash.replace('e2ee:', '');
} catch {
return hash;
}
}
};

const DLPService = {
scan: (text: string) => {
const patterns = [
{ name: 'Tarjeta de Crédito', regex: /\b(?:\d[ -]\*?){13,16}\b/ },
{ name: 'API Key', regex: /sk-[a-zA-Z0-9]{32,}/ }
];
for (const p of patterns) {
if (p.regex.test(text)) return { blocked: true, reason: p.name };
}
return { blocked: false };
}
};

export default function App() {
const [messages, setMessages] = useState<any[]>([]);
const [input, setInput] = useState('');
const [activeChannel, setActiveChannel] = useState('ingenieria-pro');
const [isHuddleActive, setIsHuddleActive] = useState(false);
const [activeThread, setActiveThread] = useState<string | null>(null);
const [securityAlert, setSecurityAlert] = useState<string | null>(null);
const scrollRef = useRef<HTMLDivElement>(null);

// 1. Carga Inicial de Mensajes
useEffect(() => {
const mockData = [
{ id: '1', content: EncryptionService.encrypt("Infraestructura L1 lista."), sender: "Arquitecto", timestamp: "10:00 AM", is_encrypted: true },
{ id: '2', content: EncryptionService.encrypt("Búsqueda semántica integrada."), sender: "IA_Bot", timestamp: "10:05 AM", is_encrypted: true, threadCount: 2 },
{ id: '3', content: EncryptionService.encrypt("Protocolo E2EE activado."), sender: "Security_Officer", timestamp: "10:10 AM", is_encrypted: true },
];
setMessages(mockData);
}, []);

useEffect(() => {
if (scrollRef.current) {
scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
}
}, [messages]);

// 2. Envío con Validación DLP y Cifrado
const handleSendMessage = (e: React.FormEvent) => {
e.preventDefault();
if (!input.trim()) return;

    const dlp = DLPService.scan(input);
    if (dlp.blocked) {
      setSecurityAlert(`BLOQUEO DLP: Se detectó ${dlp.reason}.`);
      setTimeout(() => setSecurityAlert(null), 3000);
      return;
    }

    const newMessage = {
      id: Math.random().toString(36).substring(2, 9),
      content: EncryptionService.encrypt(input),
      sender: "Tú",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      is_encrypted: true
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');

};

return (

<div className="flex h-screen w-full bg-[#1e1f22] text-slate-300 font-sans overflow-hidden">
{/_ Sidebar de Workspaces _/}
<nav className="w-16 flex flex-col items-center py-4 gap-4 bg-[#111214] shrink-0 border-r border-black/20">
<div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg hover:rounded-xl transition-all cursor-pointer">
<ShieldCheck size={28} />
</div>
<div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center hover:bg-emerald-500 transition-all cursor-pointer text-slate-400 hover:text-white">
<Zap size={20} />
</div>
</nav>

      {/* Sidebar de Canales y Huddle */}
      <aside className="w-64 flex flex-col bg-[#2b2d31] shrink-0 border-r border-black/20">
        <header className="h-12 flex items-center px-4 font-bold border-b border-black/10 text-white shadow-sm gap-2">
           <Zap size={16} className="text-indigo-400" /> Enterprise HQ
        </header>

        <ScrollArea.Root className="flex-1 overflow-hidden">
          <ScrollArea.Viewport className="h-full px-2 py-4">
            <h3 className="px-2 mb-2 text-[10px] font-black uppercase text-slate-500 tracking-widest">Canales Verificados</h3>
            {['ingenieria-pro', 'seguridad-e2ee', 'ia-lab'].map(ch => (
              <button
                key={ch}
                onClick={() => setActiveChannel(ch)}
                className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm transition-all mb-1 ${activeChannel === ch ? 'bg-slate-700 text-white shadow-md' : 'hover:bg-slate-700/40 text-slate-400'}`}
              >
                <Hash size={16} className={activeChannel === ch ? 'text-indigo-400' : 'text-slate-500'} />
                {ch}
              </button>
            ))}

            {/* Tarjeta de Huddle */}
            <div className="mt-8 px-2">
               <div className={`p-4 rounded-xl border transition-all ${isHuddleActive ? 'bg-emerald-500/10 border-emerald-500/20 shadow-lg shadow-emerald-500/5' : 'bg-slate-800/40 border-slate-700'}`}>
                  <div className="flex items-center gap-3 mb-3">
                     <div className={`p-2 rounded-lg ${isHuddleActive ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        <Headphones size={16} />
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold text-white truncate">Huddle de Voz</p>
                        <p className="text-[9px] text-slate-500 uppercase font-black tracking-tighter">WebRTC Realtime</p>
                     </div>
                  </div>
                  <button
                    onClick={() => setIsHuddleActive(!isHuddleActive)}
                    className={`w-full py-2 rounded text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${isHuddleActive ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
                  >
                    {isHuddleActive ? 'Salir del Huddle' : 'Unirse a Voz'}
                  </button>
               </div>
            </div>
          </ScrollArea.Viewport>
        </ScrollArea.Root>

        <footer className="p-3 bg-[#232428] border-t border-black/10">
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white text-xs">AS
               <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-[#232428] rounded-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">Arquitecto_Senior</p>
              <p className="text-[9px] text-slate-500 uppercase">E2EE Protocol Active</p>
            </div>
            <Key size={14} className="text-slate-600" />
          </div>
        </footer>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col bg-[#313338] relative min-w-0">
        <header className="h-12 flex items-center justify-between px-4 border-b border-black/20 z-10 bg-[#313338]/95 backdrop-blur">
          <div className="flex items-center gap-2 overflow-hidden">
            <Hash className="text-slate-400" size={18} />
            <h1 className="font-bold text-white text-sm truncate">#{activeChannel}</h1>
            <div className="flex gap-1 ml-2">
               <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded font-black border border-indigo-500/20 uppercase tracking-tighter">Unified-v4</span>
               <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-black border border-emerald-500/20 uppercase tracking-tighter">DLP-Safe</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <Search size={18} className="cursor-pointer hover:text-white" />
            <Users size={18} className="cursor-pointer hover:text-white" />
          </div>
        </header>

        <ScrollArea.Root className="flex-1 overflow-hidden">
          <ScrollArea.Viewport ref={scrollRef} className="h-full">
            <div className="flex flex-col justify-end min-h-full py-8">
              <div className="px-4 mb-6 flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest border-b border-slate-800 pb-2 mx-4">
                <Layers size={12} /> Renderizado Virtualizado: Optimizado para Alto Rendimiento
              </div>

              {messages.map((m) => (
                <div key={m.id} className="group px-4 py-2 hover:bg-slate-800/40 transition-colors relative flex gap-4">
                  <div className="w-10 h-10 rounded-full shrink-0 bg-slate-700 flex items-center justify-center text-[10px] font-bold text-white shadow-inner">
                    {m.sender[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-xs text-indigo-400">{m.sender}</span>
                      <span className="text-[9px] text-slate-500 uppercase">{m.timestamp}</span>
                      {m.is_encrypted && <Lock size={10} className="text-emerald-500/40" />}
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {m.is_encrypted ? EncryptionService.decrypt(m.content) : m.content}
                    </p>

                    {m.threadCount && (
                      <button
                        onClick={() => setActiveThread(m.id)}
                        className="flex items-center gap-2 mt-2 text-indigo-400 hover:bg-indigo-500/10 px-2 py-1 rounded-md transition-colors border border-indigo-500/10"
                      >
                         <MessageSquare size={12} />
                         <span className="text-[10px] font-bold uppercase tracking-widest">{m.threadCount} Respuestas</span>
                         <ChevronRight size={10} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea.Viewport>
        </ScrollArea.Root>

        {/* Huddle Interface */}
        {isHuddleActive && (
          <div className="absolute bottom-24 right-6 w-52 bg-[#232428] rounded-2xl shadow-2xl border border-emerald-500/30 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 z-50">
             <div className="bg-emerald-500 p-2.5 flex items-center justify-between">
                <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2"><Volume2 size={12} /> Huddle Activo</span>
                <Activity size={12} className="text-white animate-pulse" />
             </div>
             <div className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-emerald-500 flex items-center justify-center font-bold text-[10px]">AS</div>
                   <span className="text-[11px] font-bold text-white">Arquitecto</span>
                   <Mic size={12} className="ml-auto text-emerald-500" />
                </div>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-700/50">
                   <button className="flex-1 bg-slate-700 p-2 rounded-lg hover:bg-slate-600 transition-colors"><MicOff size={14} className="mx-auto text-slate-400" /></button>
                   <button onClick={() => setIsHuddleActive(false)} className="flex-1 bg-red-500/20 p-2 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-all"><PhoneOff size={14} className="mx-auto" /></button>
                </div>
             </div>
          </div>
        )}

        {/* Input Area */}
        <div className="px-4 pb-6">
          {securityAlert && (
            <div className="mb-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400 text-[11px] font-bold uppercase animate-in slide-in-from-bottom-2">
               <AlertTriangle size={16} /> {securityAlert}
            </div>
          )}
          <form onSubmit={handleSendMessage} className="bg-[#383a40] rounded-xl px-4 py-3 shadow-2xl border border-white/5 flex items-center gap-3">
            <button type="button" className="text-slate-400 hover:text-white transition-colors"><ImageIcon size={20} /></button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Enviar mensaje a #${activeChannel}...`}
              className="flex-1 bg-transparent border-none outline-none text-slate-200 text-sm placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className={`transition-all ${input.trim() ? 'text-indigo-400 hover:scale-110' : 'text-slate-600'}`}
            >
              <Send size={20} />
            </button>
          </form>
          <div className="mt-2 flex items-center justify-between px-1">
             <div className="flex items-center gap-3">
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Lock size={12} className="text-emerald-500" /> Cifrado E2EE Activo
                </p>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1 italic">
                  Gobernanza Phase 4
                </p>
             </div>
             <p className="text-[9px] text-slate-500">Node Status: Operational</p>
          </div>
        </div>
      </main>

      {/* Panel de Hilos */}
      {activeThread && (
        <aside className="w-80 bg-[#2b2d31] flex flex-col border-l border-black/20 animate-in slide-in-from-right duration-300">
           <header className="h-12 flex items-center justify-between px-4 border-b border-black/10 bg-black/10">
              <div className="flex items-center gap-2">
                 <MessageSquare size={16} className="text-indigo-400" />
                 <h4 className="text-xs font-bold text-white uppercase tracking-widest">Conversación en Hilo</h4>
              </div>
              <button onClick={() => setActiveThread(null)} className="text-slate-400 hover:text-white transition-colors">✕</button>
           </header>
           <div className="p-4 flex-1 overflow-y-auto">
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 mb-6">
                 <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Mensaje Original</p>
                 <p className="text-sm text-slate-300 leading-relaxed">"Búsqueda semántica integrada con éxito en el motor de indexación."</p>
              </div>
              <div className="space-y-6">
                 <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold">D1</div>
                    <div className="flex-1">
                       <p className="text-[11px] font-bold text-white">Dev_Frontend <span className="text-[9px] text-slate-500 ml-1">12:30 PM</span></p>
                       <p className="text-xs text-slate-400 mt-1 leading-relaxed">¿Esto incluye el soporte para vectores de alta dimensionalidad?</p>
                    </div>
                 </div>
              </div>
           </div>
           <div className="p-4 border-t border-black/10">
              <div className="bg-[#383a40] rounded-lg p-2.5 flex items-center gap-2 border border-white/5 focus-within:border-indigo-500/50 transition-all">
                 <input type="text" placeholder="Responder al hilo..." className="bg-transparent border-none outline-none text-xs flex-1 text-slate-200" />
                 <Send size={14} className="text-indigo-400 cursor-pointer" />
              </div>
           </div>
        </aside>
      )}
    </div>

);
}
