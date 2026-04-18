'use client';

import React, { useState, useEffect, useRef } from 'react';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { Shield, UserX, Search, UserPlus, X, Mail, User as UserIcon, Calendar, Activity, Save, Phone, Clock, FileText, Camera, Check, Key, AlertCircle, HelpCircle } from 'lucide-react';
import { SupabaseUserRepository } from '@/infrastructure/adapters/SupabaseUserRepository';
import { User } from '@/types';
import { createNewUserAction } from './actions';
import { resetUserPasswordAction } from './reset-actions';
import { useChat } from '@/components/chat/ChatProvider';
import packageJson from '../../../../../package.json';

export default function AdminUsersPage() {
  const { onlineUsers, uploadFile } = useChat() as any;
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<User>>({});
  const [uiNotice, setUiNotice] = useState<{ title: string; message: string; type: 'error' | 'success' | 'confirm'; onConfirm?: () => void } | null>(null);
  
  // Estado para el formulario de creación (Restaurado)
  const [newUserData, setNewUserData] = useState({ email: '', username: '', role: 'member' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const repository = new SupabaseUserRepository();

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await repository.getAllUsers();
      setUsers(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleOpenDetail = (user: User) => {
    setSelectedUser(user);
    setEditData(user);
    setIsEditing(false);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSubmitting(true);
    try {
      const url = await uploadFile(file, 'image');
      if (url) {
        setEditData({ ...editData, avatarUrl: url });
        if (!isEditing && selectedUser) {
          await repository.updateUser(selectedUser.id, { avatarUrl: url });
          setSelectedUser({ ...selectedUser, avatarUrl: url });
          loadUsers();
        }
      }
    } catch (err) { setUiNotice({ title: 'Error', message: 'Fallo al subir imagen.', type: 'error' }); }
    finally { setIsSubmitting(false); }
  };

  const handleSaveProfile = async () => {
    if (!selectedUser) return;
    setIsSubmitting(true);
    try {
      await repository.updateUser(selectedUser.id, editData);
      setSelectedUser({ ...selectedUser, ...editData });
      setIsEditing(false);
      loadUsers();
      setUiNotice({ title: 'Éxito', message: 'Ficha actualizada.', type: 'success' });
    } catch (e) { setUiNotice({ title: 'Error', message: 'Fallo al guardar.', type: 'error' }); }
    finally { setIsSubmitting(false); }
  };

  const handleResetPassword = async (user: User) => {
    if (!user.email) { setUiNotice({ title: 'Error', message: 'No hay email.', type: 'error' }); return; }
    setUiNotice({
      title: 'Confirmar Enlace',
      message: `¿Enviar recuperación a ${user.email}?`,
      type: 'confirm',
      onConfirm: async () => {
        const res = await resetUserPasswordAction(user);
        if (res.success) setUiNotice({ title: 'Enviado', message: 'Enlace enviado.', type: 'success' });
      }
    });
  };

  const handleToggleActive = async (user: User) => {
    const action = user.isActive ? 'suspender' : 'activar';
    setUiNotice({
      title: 'Gobernanza',
      message: `¿Deseas ${action} a ${user.username}?`,
      type: 'confirm',
      onConfirm: async () => {
        await repository.updateUser(user.id, { isActive: !user.isActive });
        loadUsers();
      }
    });
  };

  const handleChangeRole = async (user: User, newRole: User['role']) => {
    await repository.updateUser(user.id, { role: newRole });
    loadUsers();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await createNewUserAction(newUserData.email, newUserData.username, newUserData.role);
      if (result.success) { 
        setShowCreateModal(false); 
        setNewUserData({ email: '', username: '', role: 'member' });
        loadUsers(); 
        setUiNotice({ title: 'Creado', message: 'Operador activo.', type: 'success' }); 
      } else {
        setUiNotice({ title: 'Error', message: result.error || 'Fallo al crear usuario.', type: 'error' });
      }
    } catch (err) {
      setUiNotice({ title: 'Error', message: 'Fallo de conexión.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex-1 flex flex-col bg-[#313338] h-full overflow-hidden relative font-sans">
      <header className="h-14 flex items-center justify-between px-6 border-b border-black/20 bg-[#313338]/95 backdrop-blur shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg"><Shield className="text-indigo-400" size={20} /></div>
          <div className="flex flex-col"><h1 className="font-black text-white text-[11px] uppercase tracking-[0.2em]">Gobernanza Squaads</h1><p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Base de Datos Operativa</p></div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative"><input type="text" placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} className="bg-black/20 border border-white/5 rounded-xl px-4 py-1.5 text-[10px] text-slate-300 outline-none w-64" /><Search size={14} className="absolute right-3 top-2 text-slate-600" /></div>
          <button onClick={() => setShowCreateModal(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg">Alta</button>
        </div>
      </header>

      <div className="p-6 flex-1 overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 px-6 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest bg-black/10 rounded-t-2xl border-x border-t border-white/5">
          <div className="col-span-3">Operador</div>
          <div className="col-span-3">Enlace Contacto</div>
          <div className="col-span-2">Línea Directa</div>
          <div className="col-span-2">Ventana Operativa</div>
          <div className="col-span-1">Rango</div>
          <div className="col-span-1 text-right pr-2">Acción</div>
        </div>

        <div className="flex-1 bg-black/5 border-x border-b border-white/5 rounded-b-2xl overflow-hidden">
          <ScrollArea.Root className="h-full">
            <ScrollArea.Viewport className="h-full">
              <div className="p-1 space-y-0.5">
                {loading ? <div className="p-20 text-center animate-pulse text-slate-500 text-[10px] font-black uppercase tracking-widest">Sincronizando Nodos...</div> :
                 filteredUsers.map(user => {
                   const isOnline = onlineUsers?.has(user.id);
                   return (
                     <div key={user.id} onClick={() => handleOpenDetail(user)} className="grid grid-cols-12 items-center px-5 py-3 bg-white/[0.01] hover:bg-white/[0.04] rounded-xl border border-transparent hover:border-white/5 transition-all group cursor-pointer text-[11px]">
                        <div className="col-span-3 flex items-center gap-3 pr-2">
                           <div className={`relative shrink-0`}>
                             <div className={`w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center font-black text-[10px] text-white overflow-hidden border ${isOnline ? 'border-emerald-500/50' : 'border-white/5 opacity-60'}`}>
                               {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover" /> : user.username[0].toUpperCase()}
                             </div>
                             <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#313338] ${isOnline ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-600'}`} />
                           </div>
                           <span className="font-black text-indigo-100 truncate uppercase">{user.username}</span>
                        </div>
                        <div className="col-span-3 pr-4 text-slate-400 truncate font-medium flex items-center gap-2"><Mail size={10} className="opacity-30" /> <span title={user.email || ''}>{user.email || '—'}</span></div>
                        <div className="col-span-2 pr-4 text-slate-400 truncate font-medium flex items-center gap-2"><Phone size={10} className="opacity-30" /> <span>{user.phone || '—'}</span></div>
                        <div className="col-span-2 pr-4 text-indigo-400/70 truncate font-bold flex items-center gap-2"><Clock size={10} className="opacity-30" /> <span>{user.schedule || '24/7'}</span></div>
                        <div className="col-span-1">
                           <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase border ${user.role === 'admin' ? 'text-red-400 border-red-500/20 bg-red-500/5' : 'text-indigo-300 border-indigo-500/20 bg-indigo-500/5'}`}>{user.role}</span>
                        </div>
                        <div className="col-span-1 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={(e) => { e.stopPropagation(); handleToggleActive(user); }} className={`p-1.5 rounded-lg border border-white/5 ${user.isActive ? 'text-red-400 hover:bg-red-500/10' : 'text-emerald-400 hover:bg-emerald-500/10'}`}><UserX size={14} /></button>
                          <button onClick={(e) => { e.stopPropagation(); handleResetPassword(user); }} className="p-1.5 rounded-lg border border-white/5 text-amber-400 hover:bg-amber-500/10"><Key size={14} /></button>
                        </div>
                     </div>
                   );
                 })}
              </div>
            </ScrollArea.Viewport>
          </ScrollArea.Root>
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-2xl" onClick={() => setSelectedUser(null)} />
          <div className="relative bg-[#2b2d31] w-full max-w-2xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4">
            <input type="file" ref={avatarInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
            <div className="h-40 bg-gradient-to-r from-indigo-600 to-indigo-900 relative">
               <div className="absolute -bottom-16 left-10">
                 <div className="relative group">
                    <div className="w-32 h-32 rounded-[2rem] bg-slate-800 border-8 border-[#2b2d31] shadow-2xl flex items-center justify-center text-5xl font-black text-white overflow-hidden">
                       {(editData.avatarUrl || selectedUser.avatarUrl) ? <img src={editData.avatarUrl || selectedUser.avatarUrl || ''} className="w-full h-full object-cover" /> : selectedUser.username[0].toUpperCase()}
                    </div>
                    <button onClick={() => avatarInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all rounded-[2rem] flex items-center justify-center text-white"><Camera size={32}/></button>
                 </div>
                 <div className={`absolute bottom-2 right-2 w-7 h-7 rounded-full border-4 border-[#2b2d31] ${onlineUsers?.has(selectedUser.id) ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]' : 'bg-slate-500'}`} />
               </div>
               <div className="absolute top-6 right-6 flex gap-3">
                  <button onClick={() => handleResetPassword(selectedUser)} className="p-2 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-white rounded-full transition-all border border-amber-500/20 shadow-lg"><Key size={18}/></button>
                  {!isEditing ? (
                    <button onClick={() => setIsEditing(true)} className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">Editar Perfil</button>
                  ) : (
                    <button onClick={handleSaveProfile} disabled={isSubmitting} className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg">{isSubmitting ? '...' : <><Check size={14}/> Guardar</>}</button>
                  )}
                  <button onClick={() => setSelectedUser(null)} className="p-2 bg-black/20 hover:bg-red-500 text-white rounded-full transition-all"><X size={20}/></button>
               </div>
            </div>
            <div className="pt-20 p-10 space-y-8">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-1"><label className="text-[9px] font-black text-slate-500 uppercase flex items-center gap-2"><UserIcon size={10}/> Identidad</label>{isEditing ? <input value={editData.username || ''} onChange={e => setEditData({...editData, username: e.target.value})} className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-white font-bold text-sm outline-none" /> : <p className="text-xl font-black text-white uppercase">{selectedUser.username}</p>}</div>
                  <div className="space-y-1"><label className="text-[9px] font-black text-slate-500 uppercase flex items-center gap-2"><Mail size={10}/> Enlace Contacto</label>{isEditing ? <input value={editData.email || ''} onChange={e => setEditData({...editData, email: e.target.value})} className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-white font-bold text-sm outline-none" /> : <p className="text-sm font-bold text-slate-300">{selectedUser.email || '—'}</p>}</div>
                </div>
                <div className="space-y-6">
                  <div className="space-y-1"><label className="text-[9px] font-black text-slate-500 uppercase flex items-center gap-2"><Clock size={10}/> Horario</label>{isEditing ? <input value={editData.schedule || ''} onChange={e => setEditData({...editData, schedule: e.target.value})} className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-white font-bold text-sm outline-none" /> : <p className="text-sm font-bold text-indigo-400">{selectedUser.schedule || 'Disponibilidad total'}</p>}</div>
                  <div className="space-y-1"><label className="text-[9px] font-black text-slate-500 uppercase flex items-center gap-2"><FileText size={10}/> Notas</label>{isEditing ? <textarea value={editData.bio || ''} onChange={e => setEditData({...editData, bio: e.target.value})} className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-white font-bold text-sm outline-none h-32 resize-none" /> : <p className="text-xs text-slate-400 italic leading-relaxed">{selectedUser.bio || 'Sin notas.'}</p>}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {uiNotice && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => !uiNotice.onConfirm && setUiNotice(null)} />
           <div className="relative bg-[#232428] w-full max-w-sm rounded-[2rem] border border-white/10 shadow-2xl p-8 flex flex-col items-center text-center space-y-6 animate-in zoom-in-95">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${uiNotice.type === 'error' ? 'bg-red-500/20 text-red-500' : uiNotice.type === 'confirm' ? 'bg-amber-500/20 text-amber-500' : 'bg-emerald-500/20 text-emerald-500'}`}>{uiNotice.type === 'confirm' ? <HelpCircle size={32} /> : <AlertCircle size={32} />}</div>
              <div><h3 className="text-white font-black uppercase text-sm mb-2">{uiNotice.title}</h3><p className="text-slate-400 text-xs font-medium">{uiNotice.message}</p></div>
              <div className="flex gap-3 w-full">
                {uiNotice.type === 'confirm' ? (
                  <><button onClick={() => setUiNotice(null)} className="flex-1 py-3 rounded-xl bg-white/5 text-slate-400 font-black uppercase text-[10px]">Cancelar</button><button onClick={() => { uiNotice.onConfirm?.(); setUiNotice(null); }} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-black uppercase text-[10px]">Confirmar</button></>
                ) : <button onClick={() => setUiNotice(null)} className={`w-full py-3 rounded-xl font-black uppercase text-[10px] ${uiNotice.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>Entendido</button>}
              </div>
           </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setShowCreateModal(false)} />
          <form onSubmit={handleCreateUser} className="relative bg-[#2b2d31] w-full max-w-md rounded-3xl border border-indigo-500/30 p-8 space-y-6 animate-in zoom-in-95">
            <h2 className="text-white font-black uppercase text-sm tracking-widest flex items-center gap-2"><UserPlus size={18} className="text-indigo-400" /> Nuevo Operador</h2>
            <div className="space-y-4">
              <input required type="email" value={newUserData.email} onChange={e => setNewUserData({...newUserData, email: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500/50 transition-all" placeholder="Email de acceso" />
              <input required type="text" value={newUserData.username} onChange={e => setNewUserData({...newUserData, username: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500/50 transition-all" placeholder="Identidad (Username)" />
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Nivel de Acceso</label>
                <select value={newUserData.role} onChange={e => setNewUserData({...newUserData, role: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-white text-sm outline-none">
                  <option value="member">MIEMBRO</option>
                  <option value="moderator">MODERADOR</option>
                  <option value="admin">ADMIN</option>
                </select>
              </div>
            </div>
            <button className="w-full bg-indigo-600 py-4 rounded-2xl text-white font-black uppercase text-xs hover:bg-indigo-500 shadow-xl transition-all flex items-center justify-center gap-2"><Save size={16} /> Confirmar Alta</button>
          </form>
        </div>
      )}
    </div>
  );
}
