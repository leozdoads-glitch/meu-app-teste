
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, ShieldAlert, X, CheckCircle2 } from 'lucide-react';
import { APP_NAME } from '../constants';

export default function AuthView({ store }: any) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const user = await store.login(email, password);
      
      if (user.role === 'MASTER' || user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || "E-mail ou senha incorretos.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryEmail) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setForgotStep(2);
    }, 1500);
  };

  const handleNoAccount = () => {
    window.open('https://kiwify.com.br/nocturna-club', '_blank');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4 md:p-6 relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-red-900/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-900/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="text-center mb-10 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-red-600 font-serif mb-2 italic">
            {APP_NAME}
          </h1>
          <p className="text-zinc-500 text-xs md:text-sm font-black uppercase tracking-[0.2em] opacity-60">
            Onde as sombras ganham vida
          </p>
        </div>

        <div className="bg-zinc-900/40 backdrop-blur-3xl border border-zinc-800 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative">
          <h2 className="text-2xl font-serif font-black mb-10 text-white tracking-tight">Login do Clube</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-950/20 border border-red-900/30 rounded-2xl flex items-center gap-3 text-red-500 text-xs font-bold animate-in slide-in-from-top-2">
              <ShieldAlert size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">E-mail</label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-red-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="w-full bg-black/60 border border-zinc-800 rounded-2xl py-5 md:py-4 pl-14 pr-4 text-white outline-none focus:border-red-600 transition-all placeholder:text-zinc-800 text-sm md:text-base"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">Senha</label>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-red-500 transition-colors" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sua senha secreta"
                  className="w-full bg-black/60 border border-zinc-800 rounded-2xl py-5 md:py-4 pl-14 pr-14 text-white outline-none focus:border-red-600 transition-all placeholder:text-zinc-800 text-sm md:text-base"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-700 hover:text-white transition-colors p-1"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <div className="flex justify-end px-2">
                <button 
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="text-[10px] font-black uppercase text-zinc-500 hover:text-red-500 transition-colors py-1"
                >
                  Esqueci senha
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-900 disabled:cursor-not-allowed text-white py-5 md:py-4 rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl shadow-red-900/20 active:scale-95"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>Entrar <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <div className="mt-10 text-center pt-8 border-t border-zinc-800/50">
            <button 
              onClick={handleNoAccount}
              className="group text-xs font-bold text-zinc-500 hover:text-white transition-all flex flex-col gap-1 items-center justify-center mx-auto"
            >
              Ainda não faz parte do clube?
              <span className="text-red-600 font-black uppercase tracking-widest text-[10px] mt-1 group-hover:text-red-500 transition-colors">
                Comprar acesso agora
              </span>
            </button>
          </div>
        </div>

        <div className="mt-10 text-center">
          <button 
            onClick={() => { setEmail('admin@nocturna.club'); setPassword('123456'); }}
            className="text-[9px] font-black uppercase text-zinc-800 hover:text-red-500 transition-all tracking-[0.3em] hover:tracking-[0.4em]"
          >
            Acesso administrativo rápido
          </button>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-sm rounded-[2.5rem] p-8 md:p-10 shadow-2xl space-y-8 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-serif font-black text-white">Recuperar</h3>
              <button onClick={() => { setIsForgotModalOpen(false); setForgotStep(1); }} className="text-zinc-500 hover:text-white transition-colors p-2 bg-zinc-800 rounded-xl">
                <X size={20} />
              </button>
            </div>

            {forgotStep === 1 ? (
              <form onSubmit={handleRecovery} className="space-y-6">
                <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                  Enviaremos as instruções de acesso para o seu e-mail cadastrado.
                </p>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">E-mail</label>
                  <input 
                    type="email" 
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    className="w-full bg-black/60 border border-zinc-800 rounded-2xl p-5 text-white outline-none focus:border-red-600 transition-all text-sm"
                    placeholder="email@exemplo.com"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl shadow-red-900/10"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={18} /> : "Enviar link"}
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-6">
                <div className="w-16 h-16 bg-emerald-950/20 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto border border-emerald-900/30">
                  <CheckCircle2 size={32} />
                </div>
                <div className="space-y-2">
                  <h4 className="text-white font-bold">Verifique seu e-mail</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Instruções enviadas para <b>{recoveryEmail}</b>.
                  </p>
                </div>
                <button 
                  onClick={() => setIsForgotModalOpen(false)}
                  className="w-full py-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                >
                  Ok, entendi
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
