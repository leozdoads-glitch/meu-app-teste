
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  User, Mail, Calendar, Zap, CreditCard, 
  Heart, Edit3, X, Save, Camera, 
  BookOpen, Award, Bell, Smartphone, Inbox, 
  ChevronRight, Clock, ShieldCheck, LogOut, Lock,
  CheckCircle2, AlertCircle, ChevronLeft, ArrowRight,
  Sparkles, Moon, Sun, RefreshCw
} from 'lucide-react';
import { PROGRESSION_LEVELS } from '../../constants';

export default function ProfileView({ store }: any) {
  const { currentUser, updateCurrentUser, readingProgress, favorites } = store;
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('nocturna_theme');
    return saved ? saved === 'dark' : true;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
  });

  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  // Cálculo de livros lidos (100% concluídos)
  const completedBooksCount = useMemo(() => {
    return readingProgress.filter((p: any) => p.percent >= 100).length;
  }, [readingProgress]);

  // Lógica de progressão premium baseada na nova hierarquia
  const currentLevel = useMemo(() => {
    const levels = [...PROGRESSION_LEVELS].reverse();
    return levels.find(l => completedBooksCount >= l.minBooks) || {
      id: 'novato',
      label: 'Novato',
      minBooks: 0,
      title: 'Ainda aguardando o convite.',
      description: 'Você ainda não começou sua jornada literária no abismo.'
    };
  }, [completedBooksCount]);

  const nextLevel = useMemo(() => {
    return PROGRESSION_LEVELS.find(l => l.minBooks > completedBooksCount);
  }, [completedBooksCount]);

  const progressToNextLevel = useMemo(() => {
    if (!nextLevel) return 100;
    // Ponto de partida é o minBooks do nível atual
    const currentMin = currentLevel.minBooks || 0;
    const nextMin = nextLevel.minBooks;
    const totalDiff = nextMin - currentMin;
    const currentDiff = completedBooksCount - currentMin;
    return Math.min(Math.round((currentDiff / totalDiff) * 100), 100);
  }, [completedBooksCount, currentLevel, nextLevel]);

  const booksLeftForNext = nextLevel ? nextLevel.minBooks - completedBooksCount : 0;

  const [notifSettings, setNotifSettings] = useState(() => {
    const saved = localStorage.getItem('nocturna_notif_settings');
    return saved ? JSON.parse(saved) : {
      newBook: true,
      newChapter: true,
      channelPush: true,
    };
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.remove('light-theme');
      localStorage.setItem('nocturna_theme', 'dark');
    } else {
      document.body.classList.add('light-theme');
      localStorage.setItem('nocturna_theme', 'light');
    }
  }, [isDarkMode]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('loading');
    setTimeout(() => {
      updateCurrentUser({ name: formData.name, email: formData.email });
      setSaveStatus('success');
      setTimeout(() => {
        setSaveStatus('idle');
        setIsEditing(false);
      }, 1500);
    }, 800);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        updateCurrentUser({ avatarUrl: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if(passwordData.new !== passwordData.confirm) {
      alert("As senhas não coincidem.");
      return;
    }
    setSaveStatus('loading');
    setTimeout(() => {
      setSaveStatus('success');
      setTimeout(() => {
        setSaveStatus('idle');
        setIsChangingPassword(false);
        setPasswordData({current: '', new: '', confirm: ''});
      }, 1500);
    }, 1000);
  };

  const stats = [
    { label: 'Lendo', value: readingProgress.filter((p: any) => p.percent < 100 && p.percent > 0).length || 0, icon: BookOpen },
    { label: 'Lidos', value: completedBooksCount, icon: Award }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-32 px-4 md:px-0">
      
      {/* 1. PERFIL PRINCIPAL */}
      <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden group shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12 relative z-10">
          <div className="relative shrink-0">
            <div className="w-32 h-32 md:w-44 md:h-44 rounded-full bg-zinc-800 border-4 border-zinc-900 shadow-2xl overflow-hidden flex items-center justify-center">
              {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-zinc-600" />
              )}
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-2 right-2 bg-red-600 hover:bg-red-700 text-white p-3 rounded-full border-4 border-[#0a0a0a] shadow-xl transition-all active:scale-90"
            >
              <Camera size={18} />
            </button>
            <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} className="hidden" accept="image/*" />
          </div>

          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="space-y-1">
              <h1 className="text-3xl md:text-5xl font-serif font-black tracking-tight text-white">{currentUser?.name}</h1>
              <p className="text-zinc-500 font-medium flex items-center justify-center md:justify-start gap-2">
                <Mail size={14} className="text-red-600" /> {currentUser?.email}
              </p>
            </div>
            
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button 
                onClick={() => setIsEditing(true)}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2"
              >
                <Edit3 size={14} /> Editar Perfil
              </button>
              <div className="bg-red-950/20 border border-red-900/30 text-red-500 px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                <Zap size={14} fill="currentColor" /> {currentUser?.isPremium ? 'Membro Premium' : 'Plano Básico'}
              </div>
            </div>
          </div>

          <div className="flex md:flex-col gap-6 md:gap-4 md:pl-12 md:border-l border-zinc-800/50 w-full md:w-auto justify-center">
             {stats.map((stat, i) => (
               <div key={i} className="text-center md:text-left">
                  <div className="text-2xl md:text-4xl font-black text-white leading-none">{stat.value}</div>
                  <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mt-1">{stat.label}</div>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* 2. PROGRESSÃO E NÍVEIS (GAMIFICAÇÃO) */}
      <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] p-8 md:p-10 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
             <div className="flex items-center gap-3">
                <div className="p-3 bg-red-600/10 text-red-600 rounded-2xl border border-red-900/20">
                   <Award size={24} />
                </div>
                <div>
                   <span className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.2em]">Nível Atual</span>
                   <h2 className="text-2xl md:text-3xl font-serif font-black text-white">{currentLevel.label}</h2>
                </div>
             </div>
             <p className="text-zinc-400 text-sm font-medium italic opacity-80">{currentLevel.title}</p>
          </div>

          <div className="text-center md:text-right">
             <div className="text-3xl font-black text-red-600 leading-none">{completedBooksCount} <span className="text-zinc-800 text-xl">/ {nextLevel?.minBooks || 'MAX'}</span></div>
             <div className="text-[9px] font-black uppercase tracking-widest text-zinc-600 mt-1">Obras Concluídas</div>
          </div>
        </div>

        <div className="relative py-2">
           <div className="h-4 bg-zinc-950 rounded-full border border-zinc-800 overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-red-600 via-red-500 to-purple-800 transition-all duration-1000 relative" 
                style={{ width: `${progressToNextLevel}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
           </div>
           <div className="flex justify-between mt-3">
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{currentLevel.label}</span>
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                {nextLevel ? `Faltam ${booksLeftForNext} para ${nextLevel.label}` : 'Nível Lenda Noturna Alcançado'}
              </span>
           </div>
        </div>

        <div className="mt-10 pt-8 border-t border-zinc-800/50">
           <div className="flex items-center gap-2 mb-6">
              <Sparkles size={14} className="text-yellow-600" />
              <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Seus Badges de Conquista</h3>
           </div>
           <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
              {PROGRESSION_LEVELS.map((level) => {
                const isReached = completedBooksCount >= level.minBooks;
                const isCurrent = currentLevel.id === level.id;
                return (
                  <div key={level.id} className="group relative flex flex-col items-center gap-2">
                     <div 
                        title={`${level.label}: ${level.minBooks} livros lidos - ${level.badge.description}`}
                        className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 ${
                          isReached 
                          ? (isCurrent ? 'bg-red-600 border-red-500 text-white scale-110 shadow-lg shadow-red-900/40' : 'bg-zinc-800/50 border-zinc-700 text-red-600') 
                          : 'bg-black/40 border-zinc-900 text-zinc-800 opacity-40'
                        }`}
                     >
                        <Award size={isCurrent ? 28 : 22} />
                     </div>
                     <div className="flex flex-col items-center">
                        <span className={`text-[7px] md:text-[8px] font-black uppercase text-center leading-tight tracking-tighter transition-colors ${isReached ? (isCurrent ? 'text-white' : 'text-zinc-500') : 'text-zinc-700'}`}>
                           {level.label.split(' ')[0]}
                        </span>
                        <span className="text-[6px] md:text-[7px] font-bold text-zinc-800 uppercase leading-none mt-0.5">{level.minBooks} Livros</span>
                     </div>
                  </div>
                );
              })}
           </div>
        </div>
      </section>

      {/* 3. ASSINATURA E TEMA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] p-8 space-y-6">
           <div className="flex items-center gap-3">
              <div className="p-3 bg-red-600 text-white rounded-2xl shadow-lg">
                 <Zap size={20} fill="currentColor" />
              </div>
              <div>
                 <h3 className="text-lg font-black text-white">{currentUser?.isPremium ? 'Membro Premium' : 'Plano Gratuito'}</h3>
                 <p className="text-xs text-zinc-500 font-medium">{currentUser?.isPremium ? 'Acesso total liberado' : 'Consumo limitado de capítulos'}</p>
              </div>
           </div>
           <button className="w-full bg-white text-black py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-zinc-200 transition-all shadow-xl active:scale-90">
              Gerenciar Assinatura
           </button>
        </section>

        <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] p-8 space-y-6">
           <div className="flex items-center gap-3">
              <div className="p-3 bg-zinc-800 text-zinc-400 rounded-2xl">
                 <Smartphone size={20} />
              </div>
              <div>
                 <h3 className="text-lg font-black text-white">Interface</h3>
                 <p className="text-xs text-zinc-500 font-medium">Personalize sua visualização</p>
              </div>
           </div>
           <div className="flex bg-black p-1.5 rounded-2xl border border-zinc-800">
              <button 
                onClick={() => setIsDarkMode(true)}
                className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-600'}`}
              >
                <Moon size={14} /> Escuro
              </button>
              <button 
                onClick={() => setIsDarkMode(false)}
                className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${!isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-600'}`}
              >
                <Sun size={14} /> Claro
              </button>
           </div>
        </section>
      </div>

      {/* 4. SEGURANÇA E CONTA */}
      <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] overflow-hidden divide-y divide-zinc-800/50 shadow-xl">
        <div className="p-8 pb-4">
           <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.2em] flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500" /> Segurança e Conta
           </h3>
        </div>
        
        <button 
           onClick={() => setIsChangingPassword(true)}
           className="w-full p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group"
        >
          <div className="flex items-center gap-4">
             <div className="p-2 bg-zinc-800 rounded-lg text-zinc-500 group-hover:text-red-500 transition-colors">
               <Lock size={18} />
             </div>
             <span className="text-sm font-bold text-zinc-200">Alterar Senha de Acesso</span>
          </div>
          <ChevronRight size={18} className="text-zinc-700" />
        </button>

        <button 
           onClick={() => setIsEditing(true)}
           className="w-full p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group"
        >
          <div className="flex items-center gap-4">
             <div className="p-2 bg-zinc-800 rounded-lg text-zinc-500 group-hover:text-red-500 transition-colors">
               <Mail size={18} />
             </div>
             <span className="text-sm font-bold text-zinc-200">Configurações de E-mail</span>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-[10px] text-zinc-600 font-bold uppercase">{currentUser?.email}</span>
             <ChevronRight size={18} className="text-zinc-700" />
          </div>
        </button>

        <div className="p-6">
           <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                 <div className="p-2 bg-zinc-800 rounded-lg text-zinc-500">
                   <Bell size={18} />
                 </div>
                 <span className="text-sm font-bold text-zinc-200">Notificações Push</span>
              </div>
              <button 
                onClick={() => setNotifSettings({...notifSettings, channelPush: !notifSettings.channelPush})}
                className={`w-12 h-6 rounded-full transition-all relative p-1 ${notifSettings.channelPush ? 'bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.3)]' : 'bg-zinc-800'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-all ${notifSettings.channelPush ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
           </div>
        </div>

        <button 
          onClick={() => store.logout()}
          className="w-full p-6 flex items-center gap-4 hover:bg-red-950/10 transition-colors group text-red-900 hover:text-red-500"
        >
           <div className="p-2 bg-red-950/20 rounded-lg">
             <LogOut size={18} />
           </div>
           <span className="text-sm font-black uppercase tracking-widest">Encerrar Sessão Noturna</span>
        </button>
      </section>

      {/* MODAL: EDITAR DADOS */}
      {isEditing && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <section className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl space-y-8 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between">
              <div>
                 <h3 className="text-2xl font-serif font-black text-white">Dados Pessoais</h3>
                 <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Sua identidade no clube</p>
              </div>
              <button onClick={() => setIsEditing(false)} className="text-zinc-500 p-2 hover:bg-zinc-800 rounded-xl transition-colors"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-1">Nome Completo</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  className="w-full bg-black border border-zinc-800 rounded-2xl p-4 outline-none focus:border-red-600 text-sm text-white font-medium transition-all" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-1">E-mail de Acesso</label>
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})} 
                  className="w-full bg-black border border-zinc-800 rounded-2xl p-4 outline-none focus:border-red-600 text-sm text-white font-medium transition-all" 
                />
              </div>

              <div className="pt-4">
                 <button 
                   type="submit" 
                   disabled={saveStatus === 'loading'}
                   className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                 >
                   {saveStatus === 'loading' ? (
                     <RefreshCw size={18} className="animate-spin" />
                   ) : saveStatus === 'success' ? (
                     <CheckCircle2 size={18} />
                   ) : (
                     <Save size={18} />
                   )}
                   {saveStatus === 'loading' ? 'Processando...' : saveStatus === 'success' ? 'Salvo com Sucesso' : 'Salvar Alterações'}
                 </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* MODAL: ALTERAR SENHA */}
      {isChangingPassword && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <section className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl space-y-8 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between">
              <div>
                 <h3 className="text-2xl font-serif font-black text-white">Alterar Senha</h3>
                 <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Proteja seu acesso</p>
              </div>
              <button onClick={() => setIsChangingPassword(false)} className="text-zinc-500 p-2 hover:bg-zinc-800 rounded-xl transition-colors"><X size={24} /></button>
            </div>
            
            <form onSubmit={handlePasswordChange} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-1">Senha Atual</label>
                <div className="relative">
                   <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700" size={16} />
                   <input 
                     type="password" 
                     required
                     value={passwordData.current}
                     onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                     className="w-full bg-black border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-red-600 text-sm text-white transition-all" 
                   />
                </div>
              </div>

              <div className="h-px bg-zinc-800 my-2"></div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-1">Nova Senha</label>
                <div className="relative">
                   <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700" size={16} />
                   <input 
                     type="password" 
                     required
                     value={passwordData.new}
                     onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                     className="w-full bg-black border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-red-600 text-sm text-white transition-all" 
                   />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-1">Confirmar Nova Senha</label>
                <div className="relative">
                   <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700" size={16} />
                   <input 
                     type="password" 
                     required
                     value={passwordData.confirm}
                     onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})}
                     className="w-full bg-black border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-red-600 text-sm text-white transition-all" 
                   />
                </div>
              </div>

              <div className="pt-4">
                 <button 
                   type="submit" 
                   disabled={saveStatus === 'loading'}
                   className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                 >
                   {saveStatus === 'loading' ? (
                     <RefreshCw size={18} className="animate-spin" />
                   ) : saveStatus === 'success' ? (
                     <CheckCircle2 size={18} />
                   ) : (
                     <ShieldCheck size={18} />
                   )}
                   {saveStatus === 'loading' ? 'Validando...' : saveStatus === 'success' ? 'Senha Atualizada' : 'Confirmar Nova Senha'}
                 </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
