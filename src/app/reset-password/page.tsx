'use client';

import React, { useState } from 'react';
import { createClient } from '@/infrastructure/lib/supabase-client';
import { ShieldCheck, Lock, Loader2, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const supabase = createClient();
  const router = useRouter();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#1e1f22] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#2b2d31] rounded-2xl p-8 text-center border border-emerald-500/20">
          <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg mb-6 mx-auto">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="text-xl font-black text-white uppercase tracking-widest mb-2">Contraseña Actualizada</h1>
          <p className="text-sm text-slate-400">Tu clave de encriptación ha sido reestablecida con éxito. Redirigiendo al login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1e1f22] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#2b2d31] rounded-2xl shadow-2xl border border-white/5 overflow-hidden">
        <div className="p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg mb-4">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-2xl font-black text-white uppercase tracking-widest">Nueva Clave</h1>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mt-2">Restablecimiento de Protocolo</p>
          </div>

          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nueva Clave de Encriptación</label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1e1f22] border border-white/5 rounded-xl px-10 py-3 text-sm text-white outline-none focus:border-indigo-500/50 transition-all"
                  placeholder="••••••••"
                  required
                />
                <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-600" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-600 hover:text-slate-400 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirmar Nueva Clave</label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#1e1f22] border border-white/5 rounded-xl px-10 py-3 text-sm text-white outline-none focus:border-indigo-500/50 transition-all"
                  placeholder="••••••••"
                  required
                />
                <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-600" />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-[10px] font-black uppercase tracking-tight">
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 uppercase text-xs tracking-widest"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Actualizar Contraseña'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
