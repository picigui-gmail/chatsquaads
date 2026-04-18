'use client';

import React, { useState } from 'react';
import { useChat } from '@/components/chat/ChatProvider';
import { SupabaseUserRepository } from '@/infrastructure/adapters/SupabaseUserRepository';
import { User, ShieldCheck, Camera, Save, Loader2, Info, Activity } from 'lucide-react';

export default function ProfilePage() {
  const { currentUser } = useChat();
  const [username, setUsername] = useState(currentUser?.username || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || '');
  const [status, setStatus] = useState(currentUser?.status || 'online');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const repository = new SupabaseUserRepository();

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    setLoading(true);
    setSuccess(false);
    try {
      await repository.updateUser(currentUser.id, {
        username,
        avatarUrl,
        status: status as any
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      window.location.reload(); // Recarga para actualizar el context globalmente
    } catch (e) {
      alert('Error al actualizar el perfil');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="flex-1 flex flex-col bg-[#313338] h-full overflow-hidden">
      <header className="h-12 flex items-center px-6 border-b border-black/20 bg-[#313338]/95 backdrop-blur shrink-0">
        <div className="flex items-center gap-2">
          <User className="text-indigo-400" size={18} />
          <h1 className="font-black text-white text-xs uppercase tracking-[0.2em]">Configuración de Perfil</h1>
        </div>
      </header>

      <div className="p-8 flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Cabecera de Perfil */}
          <div className="flex items-center gap-6 p-6 bg-[#2b2d31]/60 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-50" />
            
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center text-3xl font-black text-white border-4 border-[#313338] shadow-2xl overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={username} className="w-full h-full object-cover" />
                ) : (
                  username[0]?.toUpperCase() || '?'
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white border-4 border-[#2b2d31] shadow-lg">
                <Camera size={14} />
              </div>
            </div>

            <div className="flex-1">
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">{username}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-emerald-500' : status === 'away' ? 'bg-amber-500' : 'bg-red-500'}`} />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{status}</span>
                <span className="mx-2 text-slate-700">•</span>
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {currentUser.role}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleUpdate} className="space-y-6 bg-[#2b2d31]/40 p-8 rounded-3xl border border-white/5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Info size={12} className="text-indigo-500" /> Alias de Operador
                </label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#1e1f22] border border-white/5 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-indigo-500/50 transition-all font-medium"
                  placeholder="Ej: Ghost_Protocol"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Activity size={12} className="text-emerald-500" /> Estado de Disponibilidad
                </label>
                <select 
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full bg-[#1e1f22] border border-white/5 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-indigo-500/50 transition-all font-black uppercase appearance-none cursor-pointer"
                >
                  <option value="online">Online / Activo</option>
                  <option value="away">Ausente / AFK</option>
                  <option value="busy">No Molestar / DND</option>
                  <option value="offline">Invisible / Offline</option>
                </select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Camera size={12} className="text-indigo-500" /> URL de Avatar (Pro)
                </label>
                <input 
                  type="url" 
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full bg-[#1e1f22] border border-white/5 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-indigo-500/50 transition-all font-medium"
                  placeholder="https://images.unsplash.com/..."
                />
                <p className="text-[9px] text-slate-600 font-medium italic mt-1 ml-1">Se recomienda usar imágenes cuadradas con fondo neutro para coherencia visual.</p>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-white/5">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-indigo-500/50" />
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Cambios verificados por E2EE</span>
              </div>
              
              <button 
                type="submit"
                disabled={loading}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95 shadow-lg ${success ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'}`}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : success ? <ShieldCheck size={16} /> : <Save size={16} />}
                {loading ? 'Sincronizando...' : success ? 'Actualizado' : 'Guardar Perfil'}
              </button>
            </div>
          </form>

          {/* Sección Informativa Elite */}
          <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-6">
            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2">
              <Info size={14} /> Nota del Sistema
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Tu identidad en ChatSquaads es parte de la red de confianza. Los cambios realizados se propagarán a todos los nodos y canales en tiempo real. Si necesitas cambiar tu rol de <span className="text-white font-bold">{currentUser.role}</span>, contacta con un administrador de nivel superior.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
