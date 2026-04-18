'use client';

import React, { useState } from 'react';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { Hash, Zap, ShieldCheck, Headphones, Key, Lock, Plus, Shield, LogOut, Trash2 } from 'lucide-react';
import { useChat } from '@/components/chat/ChatProvider';
import ChatRoom from '@/components/chat/ChatRoom';
import AdminUsersPage from './chat/admin/users/page';
import ProfilePage from './chat/profile/page';
import { createClient } from '@/infrastructure/lib/supabase-client';
import { useRouter } from 'next/navigation';

import packageJson from '../../package.json';

export default function Page() {
  const { channels, activeChannel, setActiveChannel, createChannel, deleteChannel, currentUser, unreadCounts, signOut, users, confirmAction } = useChat();
  const [isHuddleActive, setIsHuddleActive] = useState(false);
  const [view, setView] = useState<'chat' | 'admin' | 'profile'>('chat');
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
    router.refresh();
  };

  const handleCreateChannel = async () => {
    const name = prompt('Nombre del nuevo canal:');
    if (name) {
      const slug = name.toLowerCase().replace(/\s+/g, '-');
      await createChannel(name, slug);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#1e1f22] text-slate-300 font-sans overflow-hidden">
      {/* Sidebar de Workspaces */}
      <nav className="w-16 flex flex-col items-center py-4 gap-4 bg-[#111214] shrink-0 border-r border-black/40 z-50">
        <div 
          onClick={() => setView('chat')}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all cursor-pointer group relative ${view === 'chat' ? 'bg-indigo-600 rounded-xl' : 'bg-slate-800 hover:bg-indigo-500 hover:rounded-xl'}`}
        >
          <ShieldCheck size={26} />
        </div>
        
        {currentUser?.role === 'admin' && (
          <div 
            onClick={() => setView('admin')}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer group relative ${view === 'admin' ? 'bg-indigo-600 rounded-xl text-white' : 'bg-slate-800 text-slate-400 hover:bg-emerald-500 hover:text-white hover:rounded-xl'}`}
          >
            <Shield size={20} />
            <div className="absolute left-16 bg-black text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-widest whitespace-nowrap z-[100]">Admin Panel</div>
          </div>
        )}
      </nav>

      {view === 'admin' ? (
        <AdminUsersPage />
      ) : (view as string) === 'profile' ? (
        <ProfilePage />
      ) : (
        <>
          <aside className="w-64 flex flex-col bg-[#2b2d31] shrink-0 border-r border-black/30 z-40">
            <header className="h-14 flex items-center px-4 font-black border-b border-black/20 text-white shadow-sm gap-3 bg-black/5 shrink-0">
               <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0 bg-white/5 p-1">
                 <img src="/icon.svg" className="w-full h-full object-contain" alt="Squaads Logo" />
               </div>
               <div className="flex flex-col">
                 <span className="text-[13px] font-black uppercase tracking-wider text-indigo-100">Squaads Chat</span>
                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest opacity-80">v{packageJson.version}</span>
               </div>
            </header>

            <ScrollArea.Root className="flex-1 overflow-hidden">
              <ScrollArea.Viewport className="h-full px-2 py-4">
                <h3 className="px-3 mb-3 text-[9px] font-black uppercase text-slate-500 tracking-[0.2em] flex items-center justify-between">
                  Canales Verificados
                  <button 
                    onClick={handleCreateChannel}
                    className="w-4 h-4 rounded bg-white/5 hover:bg-indigo-500 hover:text-white flex items-center justify-center text-[10px] transition-all cursor-pointer"
                  >
                    <Plus size={10} />
                  </button>
                </h3>
                <div className="space-y-0.5 mb-8">
                  {channels.filter(c => c.type !== 'direct').map(ch => (
                    <div
                      key={ch.id}
                      onClick={() => setActiveChannel(ch)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-black transition-all group relative cursor-pointer ${activeChannel?.id === ch.id ? 'bg-slate-700/80 text-white shadow-lg ring-1 ring-white/10' : 'hover:bg-slate-700/40 text-slate-400 hover:text-slate-200'}`}
                    >
                      <Hash size={14} className={`transition-colors ${activeChannel?.id === ch.id ? 'text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'}`} />
                      <span className="truncate tracking-tight uppercase">{ch.slug || ch.name}</span>
                      
                      {activeChannel?.id === ch.id ? (
                        <div className="ml-auto w-1 h-1 rounded-full bg-indigo-400 animate-pulse" />
                      ) : unreadCounts[ch.id] > 0 ? (
                        <div className="ml-auto min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full px-1 shadow-lg shadow-red-500/20 animate-in zoom-in-50">
                          {unreadCounts[ch.id] > 99 ? '99+' : unreadCounts[ch.id]}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>

                <h3 className="px-3 mb-3 text-[9px] font-black uppercase text-slate-500 tracking-[0.2em]">
                  Mensajes Directos
                </h3>
                <div className="space-y-0.5">
                  {channels.filter(c => c.type === 'direct').map(ch => {
                    // Resolución de usuario: Buscar el ID que está en el slug y no es el mío
                    const otherUser = users.find(u => u.id !== currentUser?.id && ch.slug.includes(u.id));
                    
                    return (
                      <div
                        key={ch.id}
                        onClick={() => setActiveChannel(ch)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-black transition-all group relative cursor-pointer ${activeChannel?.id === ch.id ? 'bg-slate-700/80 text-white shadow-lg ring-1 ring-white/10' : 'hover:bg-slate-700/40 text-slate-400 hover:text-slate-200'}`}
                      >
                        <div className="relative">
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[6px] font-black text-white ${activeChannel?.id === ch.id ? 'bg-indigo-500' : 'bg-slate-600'}`}>
                            {otherUser?.avatarUrl ? (
                              <img src={otherUser.avatarUrl} className="w-full h-full rounded-full object-cover" />
                            ) : (
                              otherUser?.username?.[0].toUpperCase() || '?'
                            )}
                          </div>
                          <div className={`absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full border border-[#2b2d31] ${otherUser?.status === 'online' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                        </div>
                        <span className="truncate tracking-tight uppercase">{otherUser?.username || 'Chat Privado'}</span>
                        
                        <div className="ml-auto flex items-center gap-2">
                          {activeChannel?.id === ch.id ? (
                            <div className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse" />
                          ) : unreadCounts[ch.id] > 0 ? (
                            <div className="min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full px-1 shadow-lg shadow-red-500/20 animate-in zoom-in-50">
                              {unreadCounts[ch.id] > 99 ? '99+' : unreadCounts[ch.id]}
                            </div>
                          ) : null}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              confirmAction({
                                title: '¡ADVERTENCIA: Purga Definitiva!',
                                message: '¿Estás completamente seguro? Al eliminar este chat privado, TODOS los mensajes, archivos y datos de la conversación desaparecerán para SIEMPRE de forma irrecuperable. Esta acción no se puede deshacer.',
                                type: 'danger',
                                onConfirm: () => deleteChannel(ch.id)
                              });
                            }}
                            className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-slate-500 hover:text-red-400 rounded-md transition-all"
                            title="Eliminar Chat"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea.Viewport>
            </ScrollArea.Root>

            <footer className="p-4 bg-[#232428] border-t border-black/20 shrink-0">
              <div 
                onClick={() => setView('profile')} 
                className={`flex items-center gap-3.5 group cursor-pointer p-1 -m-1 rounded-xl transition-all ${(view as string) === 'profile' ? 'bg-white/10' : 'hover:bg-white/5'}`}
              >
                <div className={`relative w-9 h-9 rounded-full flex items-center justify-center font-black text-white text-xs border border-white/10 shadow-lg group-hover:scale-105 transition-transform ${(view as string) === 'profile' ? 'bg-indigo-600' : 'bg-indigo-500'}`}>
                   {currentUser?.username?.[0].toUpperCase() || 'U'}
                   <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-[3px] border-[#232428] rounded-full shadow-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[11px] font-black truncate tracking-tight uppercase transition-colors ${(view as string) === 'profile' ? 'text-indigo-400' : 'text-white group-hover:text-indigo-400'}`}>
                    {currentUser?.username || 'Arquitecto_Elite'}
                  </p>
                  <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-1.5">
                    <Lock size={10} className="text-emerald-500/50" /> E2EE Active
                  </p>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSignOut();
                  }}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-400 transition-all cursor-pointer"
                  title="Cerrar Sesión"
                >
                  <LogOut size={14} />
                </button>
              </div>
            </footer>
          </aside>

          <ChatRoom isHuddleActive={isHuddleActive} setIsHuddleActive={setIsHuddleActive} />
        </>
      )}
    </div>
  );
}
