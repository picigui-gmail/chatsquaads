'use client';

import React, { useState } from 'react';
import { createClient } from '@/infrastructure/lib/supabase-client';
import { Zap, ShieldCheck, Mail, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const supabase = createClient();
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: { emailRedirectTo: window.location.origin }
        });
        if (error) throw error;
        alert('Revisa tu email para confirmar la cuenta');
      }
      router.push('/');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Introduce tu email primero para solicitar el restablecimiento');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setResetSent(true);
      alert('Se ha enviado un enlace de recuperación a tu email');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1e1f22] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#2b2d31] rounded-2xl shadow-2xl border border-white/5 overflow-hidden">
        <div className="p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg mb-4">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-2xl font-black text-white uppercase tracking-widest">ChatSquaads</h1>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mt-2">Protocolo de Acceso Elite</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Corporativo</label>
              <div className="relative">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1e1f22] border border-white/5 rounded-xl px-10 py-3 text-sm text-white outline-none focus:border-indigo-500/50 transition-all"
                  placeholder="operador@squaads.com"
                  required
                />
                <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-600" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Clave de Encriptación</label>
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
              {loading ? <Loader2 size={18} className="animate-spin" /> : (isLogin ? 'Iniciar Sesión' : 'Crear Cuenta')}
            </button>
          </form>

          {isLogin && (
            <div className="mt-4 text-center">
              <button 
                onClick={handleForgotPassword}
                disabled={loading}
                className="text-[10px] font-black text-slate-600 hover:text-slate-400 uppercase tracking-widest transition-colors"
              >
                ¿Olvidaste tu clave de encriptación?
              </button>
            </div>
          )}

          <div className="mt-8 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-[10px] font-black text-slate-500 hover:text-indigo-400 uppercase tracking-widest transition-colors"
            >
              {isLogin ? '¿No tienes cuenta? Solicitar Acceso' : '¿Ya tienes cuenta? Volver al Login'}
            </button>
          </div>
        </div>

        <div className="bg-black/20 p-4 flex items-center justify-center gap-6 border-t border-white/5">
           <div className="flex items-center gap-2">
              <Zap size={12} className="text-indigo-500" />
              <span className="text-[9px] font-black text-slate-600 uppercase">E2EE v1.0</span>
           </div>
           <div className="flex items-center gap-2">
              <ShieldCheck size={12} className="text-emerald-500" />
              <span className="text-[9px] font-black text-slate-600 uppercase">DLP Active</span>
           </div>
        </div>
      </div>
    </div>
  );
}
